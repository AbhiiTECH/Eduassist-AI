import sys
import io
import faiss
sys.path.insert(0, '.')

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from app.database import engine, Base
import app.models  # noqa
from app.rag.vector_store import VectorStoreService
from app.services.query_router import query_router_instance, QueryCategory

def build_pdf_file(pages_data):
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=letter)
    for title, text_paragraphs in pages_data:
        c.setFont('Helvetica-Bold', 16)
        c.drawString(50, 750, title)
        c.setFont('Helvetica', 11)
        y = 720
        for p in text_paragraphs:
            c.drawString(50, y, p)
            y -= 25
        c.showPage()
    c.save()
    buf.seek(0)
    return buf.getvalue()

def test_query_router_full():
    print("=== TESTING EDUASSIST AI QUERY ROUTER & API ENDPOINTS ===")

    # 1. Clean Database & Reset Vector Store
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    vs = VectorStoreService()
    vs.index = faiss.IndexFlatL2(768)
    vs.metadata_store = []
    vs.save_index()
    print("[TestSetup] Cleaned database tables and reset FAISS vector store.")

    # 2. Instantiate TestClient
    from fastapi.testclient import TestClient
    from app.main import app as fastapi_app
    client = TestClient(fastapi_app)

    # 3. Register & Login Authorized Manager User for Document Upload
    client.post('/api/auth/register', json={'name': 'Admin Manager', 'email': 'admin.manager@university.edu', 'password': 'password123'})
    res_login = client.post('/api/auth/login', json={'email': 'admin.manager@university.edu', 'password': 'password123'})
    token = res_login.json()['access_token']
    headers = {'Authorization': f'Bearer {token}'}

    # 4. Ingest Institutional Sample Document for RAG testing
    pdf_bytes = build_pdf_file([
        ('University Academic & Examination Regulations 2026 - Page 1', [
            'Minimum attendance requirement for appearing in end-semester examinations is 75 percent.',
            'Semester examinations are scheduled for November and May every academic year.',
            'Scholarship eligibility requirements state a minimum CGPA of 8.5 with no active backlogs.'
        ]),
        ('University Academic Regulations 2026 - Page 2', [
            'Academic regulations mandate continuous internal evaluation comprising 40 percent weightage.',
            'Students failing to register for examinations before deadline will incur a late fee of 1000 INR.'
        ])
    ])

    res_up = client.post(
        '/api/documents/upload',
        files={'file': ('academic_regulations_2026.pdf', pdf_bytes, 'application/pdf')},
        data={'title': 'University Academic & Examination Regulations 2026', 'category': 'Academics', 'description': 'Official Rules'},
        headers=headers
    )
    assert res_up.status_code == 201, f"Expected 201 on doc upload, got {res_up.status_code}: {res_up.text}"
    print("[TestSetup] Uploaded institutional document for RAG verification.")

    # 5. Define 14 Mandatory Test Cases
    test_cases = [
        # CONVERSATIONAL
        ("Hi", QueryCategory.CONVERSATIONAL),
        ("Good morning", QueryCategory.CONVERSATIONAL),
        ("Thanks", QueryCategory.CONVERSATIONAL),
        ("What can you do?", QueryCategory.CONVERSATIONAL),

        # GENERAL ACADEMIC
        ("Explain polymorphism in C++.", QueryCategory.GENERAL_ACADEMIC),
        ("What is DBMS normalization?", QueryCategory.GENERAL_ACADEMIC),
        ("Give me a 7-day DSA study plan.", QueryCategory.GENERAL_ACADEMIC),
        ("Explain recursion.", QueryCategory.GENERAL_ACADEMIC),

        # INSTITUTIONAL
        ("What is the minimum attendance requirement?", QueryCategory.INSTITUTIONAL),
        ("What are the scholarship eligibility requirements?", QueryCategory.INSTITUTIONAL),
        ("When are the semester examinations?", QueryCategory.INSTITUTIONAL),
        ("What are the academic regulations?", QueryCategory.INSTITUTIONAL),

        # OUT OF SCOPE
        ("Tell me today's weather.", QueryCategory.OUT_OF_SCOPE),
        ("Who won yesterday's cricket match?", QueryCategory.OUT_OF_SCOPE),
    ]

    print("\n==================================================")
    print("VERIFYING ROUTING CATEGORIES FOR ALL 14 TEST QUESTIONS")
    print("==================================================")

    for i, (q, expected_cat) in enumerate(test_cases, 1):
        detected_cat = query_router_instance.classify_query(q)
        print(f"[{i:02d}] Query: '{q}' -> Classified: {detected_cat.value} (Expected: {expected_cat.value})")
        assert detected_cat == expected_cat, f"Expected {expected_cat.value} for '{q}', got {detected_cat.value}"

    print("\n==================================================")
    print("VERIFYING API ENDPOINT RESPONSES FOR ALL 14 QUESTIONS")
    print("==================================================")

    for i, (q, expected_cat) in enumerate(test_cases, 1):
        res = client.post('/api/chat/query', json={'query': q}, headers=headers)
        assert res.status_code == 200
        data = res.json()

        print(f"\n[{i:02d}] Student Question: '{q}'")
        print(f"     Answer: {data['answer'][:120]}...")
        print(f"     Sources Count: {len(data['sources'])}")

        # Special Assertions
        if expected_cat == QueryCategory.CONVERSATIONAL:
            # Must NOT return RAG fallback text!
            assert "information not found in official institutional documents" not in data['answer'].lower()
            assert "couldn't find relevant information" not in data['answer'].lower()
            assert len(data['sources']) == 0
            if q == "Hi":
                assert "EduAssist AI" in data['answer']
                assert "What would you like help with?" in data['answer'] or "help" in data['answer']

        elif expected_cat == QueryCategory.GENERAL_ACADEMIC:
            assert len(data['sources']) == 0
            assert len(data['answer']) > 20

        elif expected_cat == QueryCategory.INSTITUTIONAL:
            assert len(data['sources']) > 0 or "couldn't find" in data['answer'].lower()

        elif expected_cat == QueryCategory.OUT_OF_SCOPE:
            assert "student" in data['answer'].lower() or "academic" in data['answer'].lower() or "designed" in data['answer'].lower()
            assert len(data['sources']) == 0

    print("\n==================================================")
    print("SUCCESS: ALL 14 MANDATORY QUERY ROUTING & API TESTS PASSED CLEANLY!")
    print("==================================================")

if __name__ == "__main__":
    test_query_router_full()
