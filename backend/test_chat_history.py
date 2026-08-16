import sys
import os
sys.path.insert(0, '.')

from fastapi.testclient import TestClient
from app.database.database import engine, Base
import app.models  # noqa
from app.main import app as fastapi_app

client = TestClient(fastapi_app)

def test_chat_history_full():
    print("=== TESTING CHAT HISTORY FUNCTIONALITY & POSTGRESQL PERSISTENCE ===")
    Base.metadata.create_all(bind=engine)

    # 1. Register Student 1 & Student 2
    client.post('/api/auth/register', json={'name': 'Student A', 'email': 'student.a@university.edu', 'password': 'password123'})
    res_l1 = client.post('/api/auth/login', json={'email': 'student.a@university.edu', 'password': 'password123'})
    token1 = res_l1.json()['access_token']
    h1 = {'Authorization': f'Bearer {token1}'}

    client.post('/api/auth/register', json={'name': 'Student B', 'email': 'student.b@university.edu', 'password': 'password123'})
    res_l2 = client.post('/api/auth/login', json={'email': 'student.b@university.edu', 'password': 'password123'})
    token2 = res_l2.json()['access_token']
    h2 = {'Authorization': f'Bearer {token2}'}

    # 2. Student 1 Creates Conversation
    res_create = client.post('/api/chats', json={'title': 'Exam Guidelines Conversation'}, headers=h1)
    print('Create Conversation Status:', res_create.status_code)
    assert res_create.status_code == 201
    chat_id = res_create.json()['id']

    # 3. Student 1 Renames Conversation
    res_rename = client.put(f'/api/chats/{chat_id}', json={'title': 'Renamed Exam Regulations'}, headers=h1)
    print('Rename Conversation Status:', res_rename.status_code, '| New Title:', res_rename.json()['title'])
    assert res_rename.status_code == 200
    assert res_rename.json()['title'] == 'Renamed Exam Regulations'

    # 4. Student 1 Submits RAG Query
    res_q = client.post('/api/chat/query', json={'query': 'What is the attendance requirement?', 'session_id': chat_id}, headers=h1)
    assert res_q.status_code == 200

    # 5. Student 1 Views Conversations & Date Grouping
    res_list = client.get('/api/chats', headers=h1)
    print('List Conversations Status:', res_list.status_code, '| Group:', res_list.json()[0]['group'])
    assert res_list.status_code == 200
    assert res_list.json()[0]['group'] in ['Today', 'Yesterday', 'Previous 7 days', 'Older']

    # 6. Student 1 Fetches Conversation Messages
    res_msgs = client.get(f'/api/chats/{chat_id}/messages', headers=h1)
    print('Fetch Messages Status:', res_msgs.status_code, '| Message Count:', len(res_msgs.json()))
    assert res_msgs.status_code == 200
    assert len(res_msgs.json()) >= 2

    # 7. Ownership Security Check: Student 2 attempts to rename or fetch Student 1's conversation
    res_s2_rename = client.put(f'/api/chats/{chat_id}', json={'title': 'Hacked Title'}, headers=h2)
    print('Student 2 Access Student 1 Chat Rename Status:', res_s2_rename.status_code, '| Error:', res_s2_rename.json()['detail'])
    assert res_s2_rename.status_code == 403

    res_s2_get = client.get(f'/api/chats/{chat_id}', headers=h2)
    print('Student 2 Access Student 1 Chat Get Status:', res_s2_get.status_code)
    assert res_s2_get.status_code == 403

    # 8. Student 1 Deletes Conversation
    res_del = client.delete(f'/api/chats/{chat_id}', headers=h1)
    print('Delete Conversation Status:', res_del.status_code)
    assert res_del.status_code == 204

    print('SUCCESS: ALL CHAT HISTORY & OWNERSHIP PERSISTENCE TESTS PASSED CLEANLY!')

if __name__ == "__main__":
    test_chat_history_full()
