from fastapi import FastAPI, Form, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uuid, shutil, os

app = FastAPI()

# =========================
# 🌐 CORS
# =========================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# 📂 FILE STORAGE
# =========================
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# =========================
# 🧠 IN-MEMORY DATABASE
# =========================
users = [
    {"email": "admin@test.com", "password": "123", "role": "admin"},
    {"email": "user@test.com", "password": "123", "role": "user"},
]

tokens = {}  # token -> user
complaints = []

# =========================
# 🔐 LOGIN
# =========================
@app.post("/login")
def login(email: str = Form(...), password: str = Form(...)):
    for u in users:
        if u["email"] == email and u["password"] == password:
            token = str(uuid.uuid4())
            tokens[token] = u
            return {"token": token, "role": u["role"]}

    raise HTTPException(status_code=401, detail="Invalid credentials")

# =========================
# 🧾 CREATE COMPLAINT
# =========================
@app.post("/complaint")
async def create(
    title: str = Form(...),
    description: str = Form(...),
    category: str = Form(...),
    lat: float = Form(...),
    lng: float = Form(...),
    file: UploadFile = File(None)
):
    filename = None

    if file:
        filename = f"{uuid.uuid4()}_{file.filename}"
        path = os.path.join(UPLOAD_FOLDER, filename)

        with open(path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

    complaint = {
        "id": len(complaints) + 1,
        "title": title,
        "description": description,
        "category": category,
        "lat": lat,
        "lng": lng,
        "image": filename,
        "admin_image": None,
        "votes": 0,
        "voted_users": [],
        "status": "pending"
    }

    complaints.append(complaint)
    return {"msg": "Complaint created"}

# =========================
# 📊 GET ALL COMPLAINTS
# =========================
@app.get("/complaints")
def get_all():
    return complaints

# =========================
# 👍 UPVOTE (WORKING VERSION)
# =========================
@app.post("/upvote")
def upvote(id: int = Form(...), token: str = Form(...)):

    # 🔐 Check login
    if token not in tokens:
        raise HTTPException(status_code=401, detail="Login required")

    user_email = tokens[token]["email"]

    # 🔍 Find complaint
    for c in complaints:
        if c["id"] == id:

            # 🚫 Prevent duplicate vote
            if user_email in c["voted_users"]:
                return {"msg": "Already voted"}

            # 👍 Add vote
            c["votes"] += 1
            c["voted_users"].append(user_email)

            return {
                "msg": "Vote added",
                "votes": c["votes"]
            }

    raise HTTPException(status_code=404, detail="Complaint not found")

# =========================
# 🛠️ ADMIN: UPDATE STATUS
# =========================
@app.post("/update-status")
def update_status(
    id: int = Form(...),
    status: str = Form(...),
    token: str = Form(...)
):
    if token not in tokens or tokens[token]["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")

    for c in complaints:
        if c["id"] == id:
            c["status"] = status
            return {"msg": "Status updated"}

    raise HTTPException(status_code=404, detail="Not found")

# =========================
# 📤 ADMIN IMAGE UPLOAD
# =========================
@app.post("/admin-upload")
async def admin_upload(
    id: int = Form(...),
    token: str = Form(...),
    file: UploadFile = File(...)
):
    if token not in tokens or tokens[token]["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin only")

    filename = f"{uuid.uuid4()}_{file.filename}"
    path = os.path.join(UPLOAD_FOLDER, filename)

    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    for c in complaints:
        if c["id"] == id:
            c["admin_image"] = filename
            return {"msg": "Image updated"}

    raise HTTPException(status_code=404, detail="Not found")