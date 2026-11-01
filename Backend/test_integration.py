from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)
user_id = '07af1032-e8a4-4701-94f6-846ee7c21f4e'

print('--- 1. Testing GET Profile ---')
res_prof = client.get(f'/api/profile/{user_id}')
assert res_prof.status_code == 200, f'GET profile failed: {res_prof.text}'
prof_data = res_prof.json()['data']
print('Full Name:', prof_data.get('full_name'), '| Score:', prof_data.get('profile_score'))

print('--- 2. Testing PUT Profile ---')
update_payload = {
    'full_name': 'Alex Developer',
    'headline': 'Senior AI Software Engineer',
    'skills': ['Python', 'FastAPI', 'React', 'TypeScript', 'Docker', 'Google Gemini AI'],
    'experience_years': 4
}
res_update = client.put(f'/api/profile/{user_id}', json=update_payload)
assert res_update.status_code == 200, f'PUT profile failed: {res_update.text}'
print('Profile updated successfully, new score:', res_update.json()['data'].get('profile_score'))

print('--- 3. Testing GET Resume List ---')
res_resumes = client.get(f'/api/resume/list/{user_id}')
assert res_resumes.status_code == 200, f'GET resumes failed: {res_resumes.text}'
resumes = res_resumes.json()['data']
print(f'Found {len(resumes)} resumes. First resume primary: {resumes[0].get("is_primary")}')

print('--- 4. Testing Set Primary Resume ---')
if resumes:
    set_primary_payload = {'user_id': user_id, 'resume_id': resumes[0]['id']}
    res_set = client.post('/api/resume/set-primary', json=set_primary_payload)
    assert res_set.status_code == 200, f'Set primary failed: {res_set.text}'
    print('Primary resume set successfully!')

print('\n>>> ALL BACKEND & DATABASE INTEGRATION TESTS PASSED SUCCESSFULLY! <<<')
