import sys
import os
import io
sys.path.insert(0, '.')

from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from fastapi.testclient import TestClient
from app.main import app
from app.rag.vector_store import FAISSVectorStore

client = TestClient(app)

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

def run_tests():
    print("=== TESTING DOCUMENT INGESTION PIPELINE ===")

    # 1. Login Admin Student
    client.post('/api/auth/register', json={'name': 'Admin User', 'email': 'ingest.admin@university.edu', 'password': 'password123'})
    res_l = client.post('/api/auth/login', json={'email': 'ingest.admin@university.edu', 'password': 'password123'})
    token = res_l.json()['access_token']
    headers = {'Authorization': f'Bearer {token}'}

    # Generate PDF 1: Examination & Grading Rules (2 Pages)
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

    # Generate PDF 2: Hostel & Mess Regulations (2 Pages)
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

    # Ingest Document 1
    res_doc1 = client.post(
        '/api/documents/upload',
        files={'file': ('examination_rules_2026.pdf', pdf1_bytes, 'application/pdf')},
        data={
            'title': 'University Academic Examination & Grading Rules 2025-2026',
            'category': 'Examination',
            'description': 'Official university rules regarding attendance, mid-sem exams, and re-evaluation.'
        },
        headers=headers
    )
    print('Document 1 Upload Status:', res_doc1.status_code)
    assert res_doc1.status_code == 201
    d1_data = res_doc1.json()
    print('  - Doc ID:', d1_data['id'])
    print('  - Total Pages:', d1_data['total_pages'])
    print('  - Total Chunks:', d1_data['chunk_count'])

    # Ingest Document 2
    res_doc2 = client.post(
        '/api/documents/upload',
        files={'file': ('hostel_guidelines_2026.pdf', pdf2_bytes, 'application/pdf')},
        data={
            'title': 'Campus Hostel Guidelines & Attendance Policy 2026',
            'category': 'Hostel',
            'description': 'Official hostel rules regarding gate timings, late entry, and guest policies.'
        },
        headers=headers
    )
    print('Document 2 Upload Status:', res_doc2.status_code)
    assert res_doc2.status_code == 201
    d2_data = res_doc2.json()
    print('  - Doc ID:', d2_data['id'])
    print('  - Total Pages:', d2_data['total_pages'])
    print('  - Total Chunks:', d2_data['chunk_count'])

    # VERIFICATIONS
    print('\n=== VERIFYING PIPELINE REQUIREMENTS ===')
    
    # 1. Verify File Storage
    print('1. File Storage Verification:')
    p1_exists = os.path.exists('./data/uploads/examination_rules_2026.pdf')
    p2_exists = os.path.exists('./data/uploads/hostel_guidelines_2026.pdf')
    print('   - PDF 1 saved on disk:', p1_exists)
    print('   - PDF 2 saved on disk:', p2_exists)
    assert p1_exists and p2_exists

    # 2. Verify FAISS Vector Engine
    vs = FAISSVectorStore()
    print('2. FAISS Vector Store Index Verification:')
    print('   - Total Dense Vectors in FAISS Index:', vs.index.ntotal)
    print('   - Total Metadata Records:', len(vs.metadata_store))
    assert vs.index.ntotal > 0

    # 3. Verify Metadata & Page Number Preservation
    print('3. Metadata & Page Preservation Verification:')
    for idx, meta in enumerate(vs.metadata_store):
        print(f"   - Chunk {idx}: Doc=\"{meta.get('document_title')}\" | Page={meta.get('page_number')} | Category={meta.get('category')}")
        assert meta.get('document_id') is not None
        assert meta.get('document_title') is not None
        assert meta.get('page_number') in [1, 2]
        assert meta.get('chunk_index') is not None

    print('\nSUCCESS: ALL 6 INGESTION PIPELINE VERIFICATIONS PASSED SUCCESSFULLY!')

if __name__ == "__main__":
    run_tests()
