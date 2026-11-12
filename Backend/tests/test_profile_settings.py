import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.routers.profile import active_deletion_otps
import time

client = TestClient(app)

def test_send_delete_otp_email_mismatch():
    """Test that mismatched email is rejected."""
    # Anatuli's ID with wrong email
    res = client.post("/api/profile/account/send-delete-otp", json={
        "user_id": "be89b9e6-1164-4a92-b703-a9ceb92a58c2",
        "email": "wrongemail@gmail.com"
    })
    assert res.status_code == 400
    assert "does not match" in res.json().get("detail", "")

def test_send_delete_otp_success():
    """Test sending OTP with the matching email."""
    res = client.post("/api/profile/account/send-delete-otp", json={
        "user_id": "be89b9e6-1164-4a92-b703-a9ceb92a58c2",
        "email": "anatuli78660@gmail.com"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert "anatuli78660@gmail.com" in data["message"]
    # Verify OTP was registered in active_deletion_otps
    assert "be89b9e6-1164-4a92-b703-a9ceb92a58c2" in active_deletion_otps
    otp = active_deletion_otps["be89b9e6-1164-4a92-b703-a9ceb92a58c2"]["otp"]
    assert len(otp) == 6
    assert otp.isdigit()

def test_delete_account_invalid_code():
    """Test delete account rejection with incorrect code."""
    res = client.post("/api/profile/account/delete-account", json={
        "user_id": "be89b9e6-1164-4a92-b703-a9ceb92a58c2",
        "email": "anatuli78660@gmail.com",
        "confirmation_code": "000000"
    })
    assert res.status_code == 400
    assert "Invalid confirmation code" in res.json().get("detail", "")

    # Cleanup test entry
    if "be89b9e6-1164-4a92-b703-a9ceb92a58c2" in active_deletion_otps:
        del active_deletion_otps["be89b9e6-1164-4a92-b703-a9ceb92a58c2"]
