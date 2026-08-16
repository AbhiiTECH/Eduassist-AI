import sys
import os
import io
import faiss
sys.path.insert(0, '.')

from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from app.database import engine, Base
import app.models  # noqa
from app.rag.vector_store import VectorStoreService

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

def test_full_rag_gemini_pipeline():
    print("=== TESTING COMPLETE RAG + GEMINI GENERATION PIPELINE ===")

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
    from app.main import app
    client = TestClient(app)

    # 3. Register & Login Student User
    client.post('/api/auth/register', json={'name': 'RAG Tester', 'email': 'rag.tester@university.edu', 'password': 'password123'})
    res_login = client.post('/api/auth/login', json={'email': 'rag.tester@university.edu', 'password': 'password123'})
    token = res_login.json()['access_token']
    headers = {'Authorization': f'Bearer {token}'}

    # 4. Ingest Sample Institutional PDFs
    pdf1_bytes = build_pdf_file([
        ('University Examination Rules 2026 - Page 1', [
            'Minimum attendance requirement for appearing in end-semester examinations is 75 percent.',
            'Students falling between 65 percent and 74 percent attendance must submit medical certificates for condonation.',
            'Mid-semester examinations carry 30 percent weightage towards the final grade calculation.'
        ]),
        ('University Examination Rules 2026 - Page 2', [
            'Re-evaluation applications must be submitted within 15 days of result publication.',
            'A non-refundable fee of 500 INR per subject is required for answer script re-checking.',
            'Grade point average CGPA is calculated on a 10.0 relative grading scale.'
        ])
    ])

    pdf2_bytes = build_pdf_file([
        ('Campus Hostel & Mess Regulations 2026 - Page 1', [
            'Hostel main gates close strictly at 10:00 PM on all weekdays and weekends.',
            'Late entries require prior approval from the Chief Warden via student portal.',
            'Mess fees are payable at the start of each semester and non-refundable after 30 days.'
        ]),
        ('Campus Hostel & Mess Regulations 2026 - Page 2', [
            'Day scholars and outside guests are strictly prohibited from staying overnight in hostel rooms.',
            'Violation of hostel discipline rules will result in a 2000 INR fine and notification to parents.',
            'Room allotment is valid for one academic year and subject to semester renewal.'
        ])
    ])

    res_up1 = client.post(
        '/api/documents/upload',
        files={'file': ('examination_rules_2026.pdf', pdf1_bytes, 'application/pdf')},
        data={'title': 'University Academic Examination & Grading Rules 2025-2026', 'category': 'Examination', 'description': 'Rules'},
        headers=headers
    )
    assert res_up1.status_code == 201

    res_up2 = client.post(
        '/api/documents/upload',
        files={'file': ('hostel_guidelines_2026.pdf', pdf2_bytes, 'application/pdf')},
        data={'title': 'Campus Hostel Guidelines & Attendance Policy 2026', 'category': 'Hostel', 'description': 'Rules'},
        headers=headers
    )
    assert res_up2.status_code == 201

    # 5 Questions WITH answers in institutional documents
    questions_with_answers = [
        "What is the minimum attendance requirement for appearing in end-semester examinations?",
        "What is the condonation attendance policy for medical certificates?",
        "What is the fee required for answer script re-checking?",
        "What time do hostel main gates close on weekdays?",
        "What is the fine for hostel discipline rule violations?"
    ]

    # 5 Institutional Questions WITHOUT answers in ingested documents
    questions_without_answers = [
        "What is the campus wifi login procedure for new students?",
        "What are the campus swimming pool open hours during summer vacation?",
        "How do I register for deep space quantum physics lab research?",
        "What is the procedure for obtaining an official university transcript?",
        "What are the vehicle parking guidelines for undergraduate students on campus?"
    ]

    print("\n==================================================")
    print("TEST 1: 5 QUESTIONS WITH ANSWERS IN DOCUMENTS")
    print("==================================================")

    for i, q in enumerate(questions_with_answers, 1):
        print(f"\n[Q{i}] Student Question: '{q}'")
        res = client.post('/api/chat/query', json={'query': q}, headers=headers)
        assert res.status_code == 200
        data = res.json()

        print(f"    Answer: {data['answer'][:120]}...")
        print(f"    Sources Cited ({len(data['sources'])}): {data['sources']}")
        print(f"    Is Fallback: {data['is_fallback']}")

        assert data['is_fallback'] is False
        assert len(data['sources']) > 0
        assert "document" in data['sources'][0] or "docTitle" in data['sources'][0]
        assert "page" in data['sources'][0]

    print("\n==================================================")
    print("TEST 2: 5 QUESTIONS WITHOUT ANSWERS IN DOCUMENTS")
    print("==================================================")

    for i, q in enumerate(questions_without_answers, 1):
        print(f"\n[Q{i}] Student Question: '{q}'")
        res = client.post('/api/chat/query', json={'query': q}, headers=headers)
        assert res.status_code == 200
        data = res.json()

        print(f"    Answer: {data['answer'][:140]}...")
        print(f"    Sources Cited: {data['sources']}")
        print(f"    Is Fallback: {data['is_fallback']}")

        # ZERO HALLUCINATION VERIFICATION
        assert data['is_fallback'] is True
        assert len(data['sources']) == 0
        assert "couldn't find" in data['answer'].lower() or "could not find" in data['answer'].lower() or "not found" in data['answer'].lower()

    print("\nSUCCESS: ALL 10 RAG + GEMINI PIPELINE TESTS PASSED CLEANLY!")
    print("Zero hallucination guardrail verified across all test cases.")

if __name__ == "__main__":
    test_full_rag_gemini_pipeline()
