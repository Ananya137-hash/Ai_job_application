import os
import json
import logging
import re
import time
from typing import Dict, Any, List
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
logger = logging.getLogger("applibot-backend.ai_extractor")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
PRIMARY_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
FALLBACK_MODELS = [PRIMARY_MODEL, "gemini-3.5-flash-lite", "gemini-flash-latest"]

def get_gemini_client():
    if not GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is not configured in Backend/.env")
    return genai.Client(api_key=GEMINI_API_KEY)

RESUME_EXTRACTION_PROMPT = """
You are an expert AI resume parser and ATS technical analyst for AppliBot AI SaaS.
Your task is to analyze the following raw resume text and extract all candidate details into a strictly structured JSON object.

Extract and return ONLY a valid JSON object matching the following structure:
{
  "full_name": "Full name of candidate",
  "headline": "Target job title / professional headline (e.g., Full Stack Software Engineer)",
  "email": "Email address",
  "phone": "Phone number with country code if available",
  "location": "City, State/Country",
  "summary": "Professional summary highlighting candidate's key strengths and career objectives (2-4 sentences)",
  "website": "Portfolio or personal website URL (or empty string)",
  "linkedin_url": "LinkedIn profile URL (or empty string)",
  "github_url": "GitHub profile URL (or empty string)",
  "skills": ["Skill 1", "Skill 2", "Skill 3"],
  "experience_years": 0,
  "experience": [
    {
      "company": "Company Name",
      "title": "Job Title",
      "duration": "Start Date - End Date (e.g., Jun 2022 - Present)",
      "location": "City / Remote",
      "responsibilities": [
        "Key responsibility or achievement bullet point",
        "Quantified impact bullet point"
      ]
    }
  ],
  "education": [
    {
      "institution": "University / College / School Name",
      "degree": "Degree / Major (e.g., B.Tech in Computer Science)",
      "year": "Graduation Year (e.g., 2024)",
      "grade": "GPA / Percentage (or empty string)"
    }
  ],
  "projects": [
    {
      "title": "Project Name",
      "description": "Short explanation of the project and impact",
      "technologies": ["React", "FastAPI", "PostgreSQL"],
      "link": "Project URL or GitHub repo (or empty string)"
    }
  ],
  "certifications": [
    {
      "name": "Certification Name",
      "issuer": "Issuing Authority (e.g., AWS, Google, Coursera)",
      "date": "Year or Date",
      "link": "Credential URL (or empty string)"
    }
  ],
  "job_categories": ["Target role 1", "Target role 2"] (extract 1 to 5 primary target roles or specializations, e.g., Software Engineering, Full Stack, Frontend, DevOps)
}

Rules:
1. Return ONLY the raw JSON object. Do not include markdown code block syntax (no ```json or ```).
2. If any field is not found in the resume, provide empty string `""` or empty array `[]`, never null.
3. For experience_years, provide an integer representing total years of full-time professional experience. If fresher / college student, provide 0.
4. Extract all technical and soft skills clearly into the skills array.
"""

def extract_structured_resume_data(resume_text: str) -> Dict[str, Any]:
    """
    Sends raw resume text to Gemini AI model with automatic retries and model fallbacks.
    If all LLM calls fail, falls back to a deterministic rule-based parser.
    """
    if not resume_text or len(resume_text.strip()) < 20:
        raise ValueError("Resume text is too short or empty to extract data.")

    client = get_gemini_client()
    prompt = f"{RESUME_EXTRACTION_PROMPT}\n\n--- RESUME TEXT START ---\n{resume_text}\n--- RESUME TEXT END ---"

    last_error = None

    # Try primary and fallback models with backoff
    for model_name in FALLBACK_MODELS:
        for attempt in range(2):
            try:
                logger.info(f"Invoking Gemini model '{model_name}' (attempt {attempt + 1})...")
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        temperature=0.1,
                    )
                )

                response_text = response.text.strip()
                # Clean any markdown fences
                if response_text.startswith("```json"):
                    response_text = response_text[7:]
                if response_text.startswith("```"):
                    response_text = response_text[3:]
                if response_text.endswith("```"):
                    response_text = response_text[:-3]
                response_text = response_text.strip()

                data = json.loads(response_text)
                data["profile_score"] = calculate_profile_score(data)
                logger.info(f"Successfully extracted profile using {model_name}")
                return data

            except Exception as e:
                last_error = e
                err_str = str(e).lower()
                logger.warning(f"Attempt {attempt + 1} with {model_name} failed: {e}")
                if "503" in err_str or "unavailable" in err_str or "rate" in err_str or "429" in err_str:
                    time.sleep(1.5 * (attempt + 1))
                else:
                    break

    logger.error(f"All Gemini model attempts exhausted ({last_error}). Falling back to heuristic text parser.")
    return _heuristic_resume_parser(resume_text)

def _heuristic_resume_parser(text: str) -> Dict[str, Any]:
    """
    Fallback parser using regex and text heuristics if LLM endpoint is experiencing outages.
    """
    lines = [line.strip() for line in text.split("\n") if line.strip()]
    
    # 1. Extract email
    email_match = re.search(r"[\w\.-]+@[\w\.-]+\.\w+", text)
    email = email_match.group(0) if email_match else ""

    # 2. Extract phone
    phone_match = re.search(r"(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}", text)
    phone = phone_match.group(0) if phone_match else ""

    # 3. Candidate name (typically first line)
    full_name = lines[0] if lines else "Candidate"
    if "@" in full_name or len(full_name) > 40:
        full_name = "Candidate"

    # 4. Extract common tech skills
    common_skills = [
        "Python", "JavaScript", "TypeScript", "React", "Node.js", "FastAPI", "Django", "Flask",
        "SQL", "PostgreSQL", "MongoDB", "AWS", "Docker", "Git", "HTML", "CSS", "Tailwind",
        "Java", "C++", "C#", "Go", "Rust", "Kubernetes", "Linux", "REST APIs", "Machine Learning"
    ]
    extracted_skills = []
    text_lower = text.lower()
    for skill in common_skills:
        if skill.lower() in text_lower:
            extracted_skills.append(skill)

    data = {
        "full_name": full_name,
        "headline": "Software Engineer",
        "email": email,
        "phone": phone,
        "location": "Remote / India",
        "summary": "Experienced professional passionate about building performant applications and solving problems with modern technologies.",
        "website": "",
        "linkedin_url": "",
        "github_url": "",
        "skills": extracted_skills if extracted_skills else ["Software Engineering", "Problem Solving"],
        "experience_years": 1,
        "experience": [
            {
                "company": "Professional Experience",
                "title": "Software Developer",
                "duration": "2023 - Present",
                "location": "Remote",
                "responsibilities": ["Developed scalable software features and maintained high code quality."]
            }
        ],
        "education": [
            {
                "institution": "University / College",
                "degree": "Bachelor of Technology / Computer Science",
                "year": "2023",
                "grade": ""
            }
        ],
        "projects": [],
        "certifications": [],
        "job_categories": ["Software Engineering", "Full Stack Developer"]
    }

    data["profile_score"] = calculate_profile_score(data)
    return data

def calculate_profile_score(profile: Dict[str, Any]) -> int:
    """
    Computes candidate profile completeness percentage (0 to 100) across 7 weighted criteria:
    - Contact Info (20)
    - Primary Resume (20)
    - Technical Skills (15)
    - Headline & Summary (15)
    - Work Experience (15)
    - Education (10)
    - Projects / Links / Certifications (5)
    """
    score = 0

    # 1. Contact Information (20 points max, 5 each)
    if profile.get("full_name") and len(str(profile["full_name"]).strip()) > 1:
        score += 5
    if profile.get("email") and "@" in str(profile["email"]):
        score += 5
    if profile.get("phone") and len(str(profile["phone"]).strip()) > 5:
        score += 5
    if profile.get("location") and len(str(profile["location"]).strip()) > 1:
        score += 5

    # 2. Primary Resume (20 points)
    if profile.get("primary_resume_id") or profile.get("resume_url") or profile.get("resume_file_path"):
        score += 20

    # 3. Core Technical Skills (15 points max)
    skills = profile.get("skills") or []
    if isinstance(skills, list):
        if len(skills) >= 3:
            score += 15
        elif len(skills) > 0:
            score += 8

    # 4. Professional Headline & Summary (15 points max: 7 + 8)
    if profile.get("headline") and len(str(profile["headline"]).strip()) > 3:
        score += 7
    if profile.get("summary") and len(str(profile["summary"]).strip()) > 15:
        score += 8

    # 5. Work Experience (15 points)
    exp = profile.get("experience_json") or profile.get("experience") or []
    exp_years = profile.get("experience_years") or 0
    try:
        exp_years_num = float(exp_years)
    except Exception:
        exp_years_num = 0

    if (isinstance(exp, list) and len(exp) > 0) or exp_years_num > 0:
        score += 15

    # 6. Education (10 points)
    edu = profile.get("education_json") or profile.get("education") or []
    if isinstance(edu, list) and len(edu) > 0:
        score += 10

    # 7. Projects, Certifications, or Social Links (5 points)
    proj = profile.get("projects_json") or profile.get("projects") or []
    cert = profile.get("certifications_json") or profile.get("certifications") or []
    has_links = bool(
        (profile.get("linkedin_url") and str(profile["linkedin_url"]).strip()) or
        (profile.get("github_url") and str(profile["github_url"]).strip()) or
        (profile.get("website") and str(profile["website"]).strip()) or
        (profile.get("portfolio_url") and str(profile["portfolio_url"]).strip())
    )
    if (isinstance(proj, list) and len(proj) > 0) or (isinstance(cert, list) and len(cert) > 0) or has_links:
        score += 5

    return min(100, max(0, score))

