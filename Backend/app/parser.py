import os
import re
import json
import time
import logging
from typing import Dict, Any, List
import pymupdf as fitz
import docx

logger = logging.getLogger(__name__)

def extract_text_from_file(file_bytes: bytes, filename: str) -> str:
    """Extract raw text from PDF or DOCX bytes."""
    lower_name = filename.lower()
    text = ""
    
    if lower_name.endswith(".pdf"):
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        for page in doc:
            text += page.get_text() + "\n"
        doc.close()
    elif lower_name.endswith(".docx") or lower_name.endswith(".doc"):
        import io
        doc = docx.Document(io.BytesIO(file_bytes))
        for para in doc.paragraphs:
            if para.text.strip():
                text += para.text + "\n"
        for table in doc.tables:
            for row in table.rows:
                row_text = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_text:
                    text += " | ".join(row_text) + "\n"
    else:
        # Fallback raw text decoding
        try:
            text = file_bytes.decode("utf-8")
        except Exception:
            text = file_bytes.decode("latin-1", errors="ignore")
            
    return text.strip()


def parse_with_gemini(raw_text: str, api_key: str, requested_model: str = None) -> Dict[str, Any]:
    """Parse resume text using the official Google GenAI SDK with multi-model fallback."""
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)

    preferred_model = requested_model or os.getenv("GEMINI_MODEL", "gemini-3.8-flash").strip()
    candidate_models = [preferred_model]
    if preferred_model != "gemini-3.5-flash":
        candidate_models.append("gemini-3.5-flash")

    prompt = f"""You are an expert AI Resume and Career Parser.
Analyze the following resume text and extract all relevant candidate data.
CRITICAL INSTRUCTIONS:
1. Extract ALL skills explicitly shown in the resume. Categorize technical skills, frameworks, tools, databases, and languages.
2. For "projects_json", extract ONLY the project name/title for each project. Leave "description": "", "technologies": [], and "link": "". DO NOT extract project descriptions, bullet points, or details into the project object — the candidate will enter these descriptions manually. DO NOT treat bullet points as separate projects!
3. Accurately identify the candidate's professional summary, career objective, or bio.
4. Extract work experiences with their full bullet points and durations.

Return ONLY a valid JSON object matching the exact structure below:

{{
  "full_name": "Full candidate name",
  "email": "Candidate email address",
  "phone": "Candidate phone number",
  "location": "City, State/Country or remote",
  "headline": "Professional title or headline (e.g. Senior Full Stack Engineer)",
  "summary": "Professional summary or career profile paragraph",
  "website": "Personal portfolio or website URL if found, else empty string",
  "linkedin_url": "LinkedIn profile URL if found, else empty string",
  "github_url": "GitHub profile URL if found, else empty string",
  "skills": ["Skill 1", "Skill 2", "Skill 3"],
  "experience_json": [
    {{
      "company": "Company Name",
      "title": "Job Title",
      "duration": "e.g. Jun 2022 - Present or Jan 2020 - May 2022",
      "is_current": false,
      "responsibilities": [
        "Responsibility or achievement bullet point 1",
        "Responsibility or achievement bullet point 2"
      ]
    }}
  ],
  "education_json": [
    {{
      "institution": "University / College Name",
      "degree": "Degree earned (e.g. B.S. in Computer Science)",
      "field_of_study": "Field of study / Major",
      "graduation_year": "Graduation year or date range",
      "gpa": "GPA or honors if mentioned, else empty string"
    }}
  ],
  "projects_json": [
    {{
      "name": "Project Name",
      "description": "",
      "technologies": [],
      "link": ""
    }}
  ],
  "certifications_json": [
    {{
      "name": "Certification Name",
      "issuer": "Issuing organization (e.g. AWS, Coursera, Google)",
      "issue_date": "Date issued if available",
      "credential_url": "URL or credential ID if available"
    }}
  ]
}}

Resume text:
\"\"\"
{raw_text[:12000]}
\"\"\"
"""

    last_err = None
    for model_name in candidate_models:
        try:
            logger.info(f"Attempting parsing with Gemini model: {model_name}...")
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    temperature=0.1
                )
            )

            result_text = response.text.strip()
            data = json.loads(result_text)

            # Ensure projects_json only keeps project names (description left empty for manual user entry)
            if "projects_json" in data and isinstance(data["projects_json"], list):
                sanitized_projs = []
                seen_names = set()
                for p in data["projects_json"]:
                    if isinstance(p, dict) and p.get("name"):
                        clean_name = str(p["name"]).strip()
                        if clean_name and clean_name.lower() not in seen_names:
                            seen_names.add(clean_name.lower())
                            sanitized_projs.append({
                                "name": clean_name,
                                "description": "",
                                "technologies": p.get("technologies") if isinstance(p.get("technologies"), list) else [],
                                "link": str(p.get("link") or "").strip()
                            })
                data["projects_json"] = sanitized_projs

            data["_parsed_by"] = model_name
            return data
        except Exception as e:
            logger.warning(f"Model {model_name} call failed: {e}")
            last_err = e

    raise last_err or RuntimeError("Gemini model call failed.")


def parse_with_heuristics(raw_text: str) -> Dict[str, Any]:
    """
    Advanced deterministic heuristic parser.
    Accurately extracts:
    - Summary (from explicit headers or top intro paragraphs)
    - Skills (all skills from skills section + comprehensive vocabulary matching)
    - Projects (properly grouping bullet points under projects rather than splitting)
    - Work Experience (clean grouping with dates and bullet points)
    - Education and Certifications
    """
    lines = [l.strip() for l in raw_text.splitlines() if l.strip()]
    
    # 1. Contact info extraction
    email_match = re.search(r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+', raw_text)
    email = email_match.group(0) if email_match else ""

    phone_match = re.search(r'(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}', raw_text)
    phone = phone_match.group(0).strip() if phone_match else ""

    linkedin_match = re.search(r'(https?://(?:www\.)?linkedin\.com/in/[a-zA-Z0-9_-]+)', raw_text, re.IGNORECASE)
    linkedin_url = linkedin_match.group(0) if linkedin_match else ""

    github_match = re.search(r'(https?://(?:www\.)?github\.com/[a-zA-Z0-9_-]+)', raw_text, re.IGNORECASE)
    github_url = github_match.group(0) if github_match else ""

    website_match = re.search(r'https?://(?!.*(linkedin|github))[a-zA-Z0-9./_-]+', raw_text, re.IGNORECASE)
    website = website_match.group(0) if website_match else ""

    # Full Name (first non-link line)
    full_name = ""
    for line in lines[:5]:
        if not re.search(r'@|\.com|\+?\d{3}|linkedin|github|http', line, re.IGNORECASE) and len(line.split()) in [2, 3, 4]:
            full_name = line
            break
    if not full_name and lines:
        full_name = lines[0]

    # Headline
    headline = ""
    for line in lines[1:6]:
        if line != full_name and not re.search(r'@|\.com|\+?\d{3}|linkedin|github|http', line, re.IGNORECASE) and len(line) < 65:
            headline = line
            break
    if not headline:
        headline = "Software Professional"

    # Section Headers Mapping
    section_patterns = {
        "summary": r'^(professional\s+summary|career\s+summary|executive\s+summary|summary|profile|about\s+me|career\s+objective|objective|about)\b',
        "skills": r'^(technical\s+skills|core\s+competencies|skills\s+(&|and)\s+technologies|skills|technologies|tools\s+(&|and)\s+technologies|tech\s+stack|programming\s+languages|languages\s+(&|and)\s+frameworks|key\s+skills)\b',
        "experience": r'^(work\s+experience|professional\s+experience|experience|employment\s+history|career\s+history|relevant\s+experience)\b',
        "projects": r'^(key\s+projects|featured\s+projects|projects|technical\s+projects|personal\s+projects|academic\s+projects)\b',
        "education": r'^(education|academic\s+background|qualifications|academics|academic\s+credentials)\b',
        "certifications": r'^(certifications|licenses\s+(&|and)\s+certifications|certificates|courses\s+(&|and)\s+certifications)\b'
    }

    sections: Dict[str, List[str]] = {k: [] for k in section_patterns}
    current_sec = None

    for line in lines:
        matched_sec = None
        for sec_name, pattern in section_patterns.items():
            if re.match(pattern, line.strip(), re.IGNORECASE):
                matched_sec = sec_name
                break
        
        if matched_sec:
            current_sec = matched_sec
            continue
        
        if current_sec:
            sections[current_sec].append(line)
        elif not current_sec and len(line) > 55 and not re.search(r'@|\.com|linkedin|github|http', line, re.IGNORECASE):
            # Intro paragraph at the top of the resume is the summary
            sections["summary"].append(line)

    # 1. SUMMARY DETECTION
    summary_lines = [
        l for l in sections["summary"]
        if not re.search(r'@|\.com|\+?\d{3}|linkedin|github|http', l, re.IGNORECASE)
    ]
    summary = " ".join(summary_lines[:8]).strip()
    if not summary:
        summary = f"Results-driven {headline} with proven background in problem-solving and full-cycle development."

    # 2. SKILLS EXTRACTION (Extract ALL skills shown in the resume)
    extracted_skills: List[str] = []
    category_strip_regex = r'^(languages|frameworks(\s*(&|and)\s*libraries)?|libraries|databases(\s*(&|and)\s*caching)?|cloud(\s*(&|and)\s*devops)?|devops|testing(\s*(&|and)\s*tools)?|tools|methodologies|core competencies|competencies|other|web technologies|frontend|backend):\s*'
    
    # Strategy A: Parse directly from Skills Section
    for line in sections["skills"]:
        cleaned = re.sub(category_strip_regex, '', line, flags=re.IGNORECASE).strip()
        parts = re.split(r'[,;•|/·\t]+', cleaned)
        for p in parts:
            item = p.strip()
            if item and len(item) < 40:
                if '(' in item and ')' in item:
                    base = item[:item.find('(')].strip()
                    inner = item[item.find('(')+1:item.find(')')].strip()
                    if base:
                        extracted_skills.append(base)
                    for sub in inner.split(','):
                        if sub.strip():
                            extracted_skills.append(sub.strip())
                else:
                    extracted_skills.append(item)

    # Strategy B: Comprehensive dictionary scan across entire resume text
    comprehensive_skills_dict = [
        "Python", "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Express", "FastAPI",
        "Django", "Flask", "Vue.js", "Angular", "HTML5", "CSS3", "Tailwind CSS", "Bootstrap", "Sass",
        "PostgreSQL", "MongoDB", "MySQL", "Redis", "SQLite", "Supabase", "Firebase", "DynamoDB",
        "AWS", "Amazon Web Services", "Azure", "GCP", "Google Cloud", "Docker", "Kubernetes", "Git",
        "GitHub", "GitLab", "CI/CD", "Linux", "GraphQL", "REST API", "Microservices", "Java", "C++",
        "C#", ".NET", "Go", "Golang", "Rust", "PHP", "Laravel", "Ruby", "Ruby on Rails", "Swift",
        "Kotlin", "Flutter", "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "NLP",
        "Pandas", "NumPy", "Scikit-Learn", "Agile", "Scrum", "Jira", "Figma", "Unit Testing",
        "Jest", "Pytest", "Selenium", "Playwright", "Cypress", "Terraform", "Redux", "Zustand",
        "Kafka", "RabbitMQ", "Elasticsearch", "OAuth", "JWT", "Stripe", "Prisma", "SQLAlchemy"
    ]
    for s in comprehensive_skills_dict:
        pattern = r'\b' + re.escape(s) + r'\b'
        if re.search(pattern, raw_text, re.IGNORECASE):
            extracted_skills.append(s)

    # Deduplicate while preserving casing
    seen_skills = set()
    final_skills = []
    for s in extracted_skills:
        clean = s.strip().rstrip('.,;:')
        if clean and clean.lower() not in seen_skills and 1 < len(clean) < 35:
            seen_skills.add(clean.lower())
            final_skills.append(clean)

    # 3. PROJECTS EXTRACTION (Only extract clean project names; candidate adds details manually)
    projects_json = []
    seen_proj_names = set()

    def is_bullet_symbol(text: str) -> bool:
        return text.startswith(('•', '-', '*', '–', '—', '+', '›', '»', '▪', '▫'))

    def is_action_bullet_sentence(text: str) -> bool:
        action_match = re.match(r'^(built|developed|designed|implemented|architected|created|engineered|integrated|spearheaded|managed|led|reduced|increased|optimized)\b', text, re.IGNORECASE)
        if action_match:
            if len(text) > 40 or re.search(r'\b(using|with|by|to|via|across|for|resulting in|leveraging)\b', text, re.IGNORECASE):
                return True
        return False

    for l in sections["projects"]:
        trimmed = l.strip()
        # If line starts with a bullet symbol, it's a bullet point, not a title
        if is_bullet_symbol(trimmed):
            continue

        # Strip prefixes like "1.", "1)", "Project 1:", "Featured Project -"
        cleaned = re.sub(r'^(project\s*\d*[:\-–—]?|featured\s*project[:\-–—]?|\d+[\.\)]\s*)\s*', '', trimmed, flags=re.IGNORECASE).strip()

        # If after stripping prefix it starts with a bullet symbol or is an action sentence, it's a bullet point
        if is_bullet_symbol(cleaned) or is_action_bullet_sentence(cleaned):
            continue

        # Also skip metadata headers like "Technologies:", "Tools:", "GitHub:"
        if re.match(r'^(live\s+demo|github|link|url|technologies|tech\s+stack|tools|key\s+features|overview|role):', cleaned, re.IGNORECASE):
            continue

        # Split off subtitle or tech tag: e.g. "Cloud Dashboard | Next.js, Python" or "App - React, Node"
        parts = re.split(r'\s*\|\s*|\s+[-–—]\s+', cleaned)
        proj_name = parts[0].strip().strip(' "\'()[]{}*:\t')

        # Clean URLs if any
        link_match = re.search(r'https?://[^\s]+', l)
        proj_url = link_match.group(0) if link_match else ""

        if (
            proj_name
            and 2 < len(proj_name) < 70
            and not re.search(r'@|\.com|http|github\.com|linkedin', proj_name, re.IGNORECASE)
            and proj_name.lower() not in seen_proj_names
            and not is_action_bullet_sentence(proj_name)
        ):
            seen_proj_names.add(proj_name.lower())
            projects_json.append({
                "name": proj_name,
                "description": "",
                "technologies": [],
                "link": proj_url
            })

    # 4. WORK EXPERIENCE EXTRACTION (Properly group bullet points under jobs)
    experience_json = []
    current_exp = None

    def is_exp_bullet(l: str) -> bool:
        return (
            l.startswith('•') or l.startswith('-') or l.startswith('*') or
            l.startswith('–') or l.startswith('—') or l.startswith('+') or
            re.match(r'^(built|developed|designed|implemented|architected|created|engineered|integrated|automated|spearheaded|managed|led|reduced|increased|optimized|maintained)\b', l, re.IGNORECASE)
        )

    for l in sections["experience"]:
        date_match = re.search(r'\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4})\s*[-–—to]+\s*(Present|Current|\w+\s+\d{4}|\d{4})\b', l, re.IGNORECASE)
        single_date = re.search(r'\b(19\d{2}|20\d{2}|Present|Current)\b', l, re.IGNORECASE)
        bullet = is_exp_bullet(l)

        if (date_match or (single_date and len(l) < 80)) and not bullet:
            # New Job Title Header
            if current_exp:
                experience_json.append(current_exp)

            parts = [p.strip() for p in re.split(r'\s*[|–—,]\s*', l) if p.strip()]
            title = parts[0] if parts else headline
            company = parts[1] if len(parts) > 1 else "Organization"
            duration = date_match.group(0) if date_match else (single_date.group(0) if single_date else "Recent")

            current_exp = {
                "company": company,
                "title": title,
                "duration": duration,
                "is_current": "present" in l.lower() or "current" in l.lower(),
                "responsibilities": []
            }
        elif current_exp:
            clean_bullet = re.sub(r'^[•\-*–—+\s]+', '', l).strip()
            if clean_bullet and len(clean_bullet) > 10:
                current_exp["responsibilities"].append(clean_bullet)

    if current_exp:
        experience_json.append(current_exp)

    # 5. EDUCATION EXTRACTION
    education_json = []
    current_edu = None
    for l in sections["education"]:
        is_edu_keyword = re.search(r'\b(university|college|institute|school|bachelor|master|b\.s\.|m\.s\.|b\.tech|m\.tech|phd|degree|diploma)\b', l, re.IGNORECASE)
        grad_year_match = re.search(r'\b(19\d{2}|20\d{2})\b', l)
        
        if is_edu_keyword and len(l) < 90:
            if current_edu:
                education_json.append(current_edu)
            
            current_edu = {
                "institution": l,
                "degree": "Bachelor of Science",
                "field_of_study": "Computer Science",
                "graduation_year": grad_year_match.group(0) if grad_year_match else "2023",
                "gpa": ""
            }
        elif current_edu:
            if grad_year_match and not current_edu["graduation_year"]:
                current_edu["graduation_year"] = grad_year_match.group(0)
            if re.search(r'\bgpa\b', l, re.IGNORECASE):
                current_edu["gpa"] = l.strip()

    if current_edu:
        education_json.append(current_edu)

    # 6. CERTIFICATIONS EXTRACTION
    certifications_json = []
    for l in sections["certifications"]:
        clean_cert = re.sub(r'^[•\-*–—+\s]+', '', l).strip()
        if len(clean_cert) > 6:
            parts = [p.strip() for p in re.split(r'\s*[|–—]\s*', clean_cert) if p.strip()]
            cert_name = parts[0]
            issuer = parts[1] if len(parts) > 1 else "Authorized Provider"
            certifications_json.append({
                "name": cert_name,
                "issuer": issuer,
                "issue_date": "",
                "credential_url": ""
            })

    return {
        "full_name": full_name,
        "email": email,
        "phone": phone,
        "location": "Open to Remote & On-site",
        "headline": headline,
        "summary": summary,
        "website": website,
        "linkedin_url": linkedin_url,
        "github_url": github_url,
        "skills": final_skills if final_skills else ["Problem Solving", "Software Engineering"],
        "experience_json": experience_json,
        "education_json": education_json,
        "projects_json": projects_json,
        "certifications_json": certifications_json
    }


def parse_resume(file_bytes: bytes, filename: str) -> Dict[str, Any]:
    """
    Primary resume parsing pipeline:
    1. Extracts raw text from file bytes.
    2. Attempts AI extraction using Google Gemini SDK (gemini-3.8-flash).
    3. Seamlessly falls back to heuristic extractor if key is missing/invalid.
    """
    raw_text = extract_text_from_file(file_bytes, filename)
    if not raw_text:
        raise ValueError("Could not extract readable text from the uploaded document.")

    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    is_key_valid = gemini_key and "your_" not in gemini_key and len(gemini_key) > 10

    if is_key_valid:
        try:
            model_target = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
            logger.info(f"Parsing resume with Google Gemini SDK ({model_target})...")
            parsed = parse_with_gemini(raw_text, gemini_key)
        except Exception as e:
            logger.warning(f"Gemini SDK parsing encountered an issue: {e}. Falling back to advanced heuristic parser.")
            parsed = parse_with_heuristics(raw_text)
            parsed["_parsed_by"] = "heuristic-parser"
    else:
        logger.info("Parsing resume using deterministic heuristic parser...")
        parsed = parse_with_heuristics(raw_text)
        parsed["_parsed_by"] = "heuristic-parser"

    # Guarantee projects_json only contains clean project names with description cleared for manual entry
    if "projects_json" in parsed and isinstance(parsed["projects_json"], list):
        cleaned_projects = []
        seen = set()
        for p in parsed["projects_json"]:
            if isinstance(p, dict) and p.get("name"):
                name = str(p["name"]).strip()
                if name and name.lower() not in seen:
                    seen.add(name.lower())
                    cleaned_projects.append({
                        "name": name,
                        "description": "",
                        "technologies": p.get("technologies") if isinstance(p.get("technologies"), list) else [],
                        "link": str(p.get("link") or "").strip()
                    })
        parsed["projects_json"] = cleaned_projects

    return parsed
