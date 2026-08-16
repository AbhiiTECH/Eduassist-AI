import sys
import os
sys.path.insert(0, '.')

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_notices_and_profile_full():
    print("=== TESTING NOTICES & PROFILE API ENDPOINTS & POSTGRESQL PERSISTENCE ===")

    # 1. Register & Login Student
    client.post('/api/auth/register', json={'name': 'Original Name', 'email': 'student.profile@university.edu', 'password': 'password123'})
    res_l = client.post('/api/auth/login', json={'email': 'student.profile@university.edu', 'password': 'password123'})
    token = res_l.json()['access_token']
    h = {'Authorization': f'Bearer {token}'}

    # 2. Get Profile
    res_p1 = client.get('/api/profile', headers=h)
    print('Initial Profile Status:', res_p1.status_code, '| Name:', res_p1.json()['name'])
    assert res_p1.status_code == 200
    assert res_p1.json()['name'] == 'Original Name'

    # 3. Update Profile (Edit Name, Student ID, Department, Semester)
    update_payload = {
        'name': 'Alexander Wright',
        'student_id': '21BCE8899',
        'department': 'Information Technology',
        'semester': '7th Semester'
    }
    res_up = client.put('/api/profile', json=update_payload, headers=h)
    print('Update Profile Status:', res_up.status_code, '| Updated Name:', res_up.json()['name'])
    assert res_up.status_code == 200
    assert res_up.json()['name'] == 'Alexander Wright'
    assert res_up.json()['student_id'] == '21BCE8899'
    assert res_up.json()['department'] == 'Information Technology'
    assert res_up.json()['semester'] == '7th Semester'

    # 4. Refresh / Re-fetch Profile to Verify Persistence in PostgreSQL
    res_p2 = client.get('/api/profile', headers=h)
    print('Persisted Profile Status:', res_p2.status_code, '| Name:', res_p2.json()['name'], '| Student ID:', res_p2.json()['student_id'])
    assert res_p2.status_code == 200
    assert res_p2.json()['name'] == 'Alexander Wright'
    assert res_p2.json()['student_id'] == '21BCE8899'

    # 5. List Notices (All & Filtered Categories)
    res_n_all = client.get('/api/notices?category=All', headers=h)
    print('Notices List (All) Status:', res_n_all.status_code, '| Notice Count:', len(res_n_all.json()))
    assert res_n_all.status_code == 200

    res_n_imp = client.get('/api/notices?category=Important', headers=h)
    print('Notices List (Important) Status:', res_n_imp.status_code, '| Count:', len(res_n_imp.json()))
    assert res_n_imp.status_code == 200

    # 6. Fetch Specific Notice Details
    if len(res_n_all.json()) > 0:
        n_id = res_n_all.json()[0]['id']
        res_n_detail = client.get(f'/api/notices/{n_id}', headers=h)
        print('Notice Detail Status:', res_n_detail.status_code, '| Title:', res_n_detail.json()['title'])
        assert res_n_detail.status_code == 200

    print('SUCCESS: ALL NOTICES & PROFILE API TESTS PASSED CLEANLY!')

if __name__ == "__main__":
    test_notices_and_profile_full()
