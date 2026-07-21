# Formulate: Automated Form Field Segmentation & Understanding System

An end-to-end, AI-powered system designed for document intelligence, form layout segmentation, and automated workflow processing. Developed as a Final Year Project (FYP) at **FAST-NUCES Peshawar (Department of Artificial Intelligence)**, **Formulate** bridges perception and multi-agent workflow automation to digitize paper and scanned university administrative forms.

The system combines a **Django REST Framework** backend, an **ONNX/OpenCV-driven AI perception layer using YOLOv11**, and a **React-based visual multi-agent workflow builder**.

---

## Key Features & Architecture

```text
┌─────────────────┐        HTTP/JSON        ┌─────────────────────────┐
│                 ├────────────────────────►│                         │
│  React Frontend │   (HttpOnly Cookies)    │      Django Backend     │
│   (Vite + CSS)  │◄────────────────────────┤  (User/Student Models)  │
└────────┬────────┘                         └────────────┬────────────┘
         │                                               │
         ▼                                               ▼
┌─────────────────┐                         ┌─────────────────────────┐
│ Visual Workflow │                         │   YOLOv11 AI Pipeline   │
│ (React Flow Canvas)                       │ (ONNX + OpenCV Tightening)
└─────────────────┘                         └─────────────────────────┘
```

### 1. Secure & Automated Backend
- **University Administration Schema:** Manages generic users and 1-to-1 linked student profiles with tracking for status, degree, program, batch, and campus.
- **Automated Data Generation:** Custom serializers automatically construct standardized roll numbers (e.g., `24P-9002`) and generate secure administrator credentials upon creation.
- **Enhanced JWT Security:** Authentication tokens are stored in **HttpOnly Set-Cookie** headers using `djangorestframework-simplejwt`, mitigating Cross-Site Scripting (XSS) risks.
- **Role-Based Access Control:** Dictates backend operational permissions and dynamic frontend UI routing (`admin` vs `student`).

### 2. Advanced Machine Learning & Perception Pipeline
- **YOLOv11 Perception Layer:** Employs fine-tuned **YOLOv11 Small** architecture for real-time document layout analysis, identifying 6 semantic class elements: `bbox`, `checkbox`, `image`, `input_label`, `table`, and `text`.
- **Letterbox Pre-processing:** Resizes input form images to 640x640 while maintaining aspect ratios using padding.
- **Precision Refinement (`pixel_tighten_detections`):** Post-processes bounding boxes using OpenCV (`cv2.findContours`) to shrink detection boundaries precisely around text and content pixels.
- **Cropping & Output API:** Saves cropped element patches to `/media/crops` and returns JSON responses containing bounding box coordinates, confidence scores, and class labels.

### 3. Modern Interactive Frontend & Agent Builder
- **Visual AI Agent Builder:** Built with `@xyflow/react` (React Flow) to allow users to build, connect, and configure visual agent workflow pipelines.
- **Document Analysis Interface:** Drag-and-drop document upload powered by Framer Motion, featuring processing timers, spatial bounding box overlays, and formatted JSON inspection.
- **Protected Routing & UX:** Role verification using `react-router-dom` `<ProtectedRoute>`, smoothed via **Lenis** momentum scrolling.

---

## Tech Stack

### Backend & Perception Engine
- **Framework:** Python / Django / Django REST Framework (DRF)
- **Database:** PostgreSQL (`psycopg2-binary`)
- **Auth:** `djangorestframework-simplejwt` (HttpOnly Cookies)
- **AI & Computer Vision:** YOLOv11 Small, ONNX Runtime, OpenCV (`cv2`), Pillow (PIL)

### Frontend
- **Core:** React 19, Vite
- **Styling:** Tailwind CSS v4
- **Workflow Canvas:** `@xyflow/react` (React Flow)
- **Animations & FX:** Framer Motion, Lenis Smooth Scroll
- **HTTP Client:** Axios

---

## Repository Structure

```text
.
├── backend/                  # Django project directory
│   ├── Backend/              # Django core configuration folder
│   ├── myapp/                # Main application folder
│   │   ├── detector.py       # ML Pipeline: ONNX YOLOv11 inference & OpenCV tightening
│   │   ├── models.py         # User & Student database models
│   │   ├── serializers.py    # Custom automation serializers (Roll No, Credentials)
│   │   └── views.py          # Auth & Detection API endpoints
│   ├── media/crops/          # Saved output cropped detections
│   └── registeration.py      # Independent demo script for seeding database
│
├── Deploy_Pack/              # Standalone client model deployment package
│   ├── best.pt               # Fine-tuned YOLOv11 model weights
│   ├── run_model.py          # Portable Python inference launcher
│   ├── requirements.txt      # Lightweight runtime requirements
│   ├── CLICK_ME_TO_RUN.bat   # Windows 1-click launcher
│   └── CLICK_ME_TO_RUN.sh    # Linux/macOS 1-click launcher
│
└── frontend/                 # React client directory
    ├── src/
    │   ├── components/       # Reusable components & ProtectedRoute wrappers
    │   ├── context/          # State management (AlertContext)
    │   ├── pages/            # Admin, Student, & Analysis views
    │   └── App.jsx           # Router & Lenis smooth scroll setup
    └── package.json
```

---

## Getting Started

### Prerequisites
- **Python** 3.10+
- **Node.js** 18+
- **PostgreSQL** installed and running

---

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create and activate a virtual environment:**
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install backend dependencies:**
   ```bash
   pip install django djangorestframework djangorestframework-simplejwt psycopg2-binary onnxruntime opencv-python Pillow ultralytics
   ```

4. **Run migrations:**
   ```bash
   python manage.py migrate
   ```

5. **(Optional) Seed Mock Data:**
   Execute the registration script to populate test Admin and Student profiles:
   ```bash
   python registeration.py
   ```

6. **Start the Django server:**
   ```bash
   python manage.py runserver
   ```

---

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

---

### Standalone Deploy Pack (One-Click Offline Inference)

For non-technical end-users needing local batch document segmentation without running the web stack:

1. Place target images inside `Deploy_Pack/test_images/`.
2. Execute the launcher script:
   - **Windows:** Double-click `CLICK_ME_TO_RUN.bat`
   - **Linux/macOS:** Run `./CLICK_ME_TO_RUN.sh`
3. Annotated outputs and detections will generate under `Deploy_Pack/results/predictions/`.

---

## Key API Endpoints

- **`POST /api/login/`**: Authenticates credentials and attaches HttpOnly JWT cookies.
- **`POST /api/detection/`**: Accepts `multipart/form-data` document images and returns bounding boxes, class labels, and confidence metrics.

---

## Roadmap & Future Directions

- **Spatial Grouping & OCR Pipeline:** Implementing a Y-axis Euclidean distance heuristic to associate detected `checkbox` elements with neighboring `input_label` bounds before sending crops to an OCR engine.
- **VLM Native UI Reconstruction:** Passing YOLO spatial bounding boxes as attention priors into Vision-Language Models (e.g., GPT-4o, Claude 3.5 Sonnet, Qwen-VL) to automatically generate native React/HTML dynamic form layouts.
- **Urdu & Multilingual Form Dataset Expansion:** Augmenting model annotations for Pakistani administrative forms containing Urdu and mixed-language content.

---

## Team & Credits

- **Institution:** FAST National University of Computer and Emerging Sciences, Peshawar Campus (Department of Artificial Intelligence)
- **Project Topic:** Automated Segmentation and Understanding of Form Documents Using YOLOv11 / Formulate Multi-Agent System
- **Project Team:**
  - **Ubaid-Ur-Rehman Bilal** (22P-9004)
  - **Muhammad Sarmad Khan** (22P-9009)
  - **Bilal Farooq** (22P-9288)
- **Project Supervisor:** **Dr. Omer Osman** (Department of AI, FAST-NUCES)
