# Project Overview: CollabForms (Form-Mate / Formulate)
### *Intelligent Multi-Agent Automated System for Form Processing*

This document provides a comprehensive technical overview of the **CollabForms** workspace, its modular structure, architectural blueprints, database schema, multi-agent specifications, and implementation roadmap.

---

## 1. Project Metadata
*   **Project Name**: CollabForms (Form-Mate / Formulate)
*   **Institution**: Department of Computer Science, FAST-NUCES Peshawar
*   **Academic Year**: Final Year Project (FYP) - 2025/2026
*   **Team Members**:
    *   Ubaid ur Rehman (22P-9004)
    *   Sarmad Khan (22P-9009)
    *   Bilal Farooq (22P-9288)
*   **Project Supervisor**: Dr. Omer Usman

---

## 2. Directory Structure & Assets Mapping

The project workspace is organized as follows:

| Directory/File | Description |
| :--- | :--- |
| **[FYP_code](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/FYP_code)** | Active version of the Django (Backend) + React (Frontend) implementation. |
| **[Form_automation](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/Form_automation)** | Legacy or base iteration of the codebase featuring initial DB utility scripts. |
| **[Diagrams](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/Diagrams)** | System design specifications (UML Use Case, Sequence, and Student Activity diagrams). |
| **[Forms](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/Forms)** | Raw and unlabeled datasets including typical university clearance & pre-approval documents. |
| **[Presentations](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/Presentations)** | Project defense slides, progress summaries, and literature reviews. |
| **[Prompting Techniques Python File](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/Prompting%20Techniques%20Python%20File)** | A folder containing 22 educational Jupyter notebooks investigating LLM prompt layouts (Few-Shot, CoT, etc.). |
| **[Research Papers](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/Research%20Papers)** | Literature reviews on document layout structure analysis and multi-agent coordination. |
| **[Agents Description.xlsx](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/Agents%20Description.xlsx)** | Spreadsheet mapping the roles, inputs, outputs, and partners for the 7 conceptual agents. |
| **[project_website.zip](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/project_website.zip)** | Frontend promotional static web landing page built in React + Tailwind. |

---

## 3. High-Level System Architecture

CollabForms uses a decoupled client-server architecture. The backend manages processing and ingestion pipelines, while the React web client handles administrative task setup, visualization, and dashboards.

```
       +-------------------------------------------------------------+
       |                        REACT CLIENT                         |
       |  +--------------------+             +--------------------+  |
       |  |  Dashboard / Upload |             |   Workflow Builder |  |
       |  +---------+----------+             +---------+----------+  |
       +------------|----------------------------------|-------------+
                    | (File Upload)                    | (JSON DAG Save)
                    v                                  v
       +-------------------------------------------------------------+
       |                     DJANGO API GATEWAY                      |
       |                                                             |
       |  +--------------------+             +--------------------+  |
       |  |   detector.py      |             |    models.py       |  |
       |  |  (YOLOv11 Inference|             |   (PostgreSQL      |  |
       |  |   & cv2 Contour)   |             |    Django ORM)     |  |
       |  +--------------------+             +--------------------+  |
       +-------------------------------------------------------------+
```

---

## 4. Multi-Agent Design Specifications
The system is architected around 7 distinct collaborative agent roles (configured in the visual workflow editor and mapped database logic):

1.  **🧠 Manager Agent**: Central coordinator. It acts as the routing kernel, receiving user form inputs and orchestrating other sub-agents.
2.  **📄 Form Extraction Agent**: Focuses on spatial layout parsing. Converts unstructured PDFs and images into structured schema models.
3.  **🔍 Validation Agent**: Inspects OCR inputs against form schema rules (mandatory check, format validators).
4.  **🧾 Form Submission Agent**: Coordinates final student submission stages, handling edge-case field omissions.
5.  **✅ Approval Agent**: Maps hierarchical administrative workflow channels (e.g., *Advisor* $\rightarrow$ *HoD* $\rightarrow$ *Director*).
6.  **🗂️ Database Agent**: Interfaces directly with PostgreSQL to query templates, insert student submissions, and write audit trails.
7.  **📬 Notification Agent**: Triggers email dispatches or real-time websocket pushes to notify users of approval states.

---

## 5. Active Implementation Details (`FYP_code`)

### A. The Ingestion & CV Pipeline
Document segmentation uses a hybrid approach:
*   **Inference**: Inside [detector.py](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/FYP_code/backend/myapp/detector.py), `weights.onnx` (YOLOv11) maps coordinates of document elements (e.g., input lines, checkmarks).
*   **Box Tightening**: Uses OpenCV (`cv2`) image manipulation inside `refine_box_with_image` to calculate Otsu binary thresholds and contour bounding rectangles to crop individual input lines precisely.
*   **Routing API**: Exposed via [views.py](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/FYP_code/backend/myapp/views.py#L42-L80) on the `/detection/` route.

### B. Database Schema
Defined inside [models.py](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/FYP_code/backend/myapp/models.py):
*   **`User`**: Custom user identity module supporting password reset codes, mobile verification formatting, and role groups.
*   **`Student`**: Holds specific parameters such as Degree (`BS`/`MS`/`PhD`), Campus (`Peshawar`, `Islamabad`, etc.), and program divisions.
*   **`AcademicRequest`**: Core transactional record mapping student form statuses (`Pending`, `Approved`, `Rejected`).

### C. Client UI & Flow Architect
*   **Routing & Authentication**: Handled in [App.jsx](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/FYP_code/frontend/src/App.jsx) with custom `ProtectedRoute` nodes separating admins and student paths.
*   **Visual Workflow DAG**: Uses `@xyflow/react` in [WorkflowManagement.jsx](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/FYP_code/frontend/pages/WorkflowManagement.jsx) allowing users to drag and drop custom agent boxes, connect outputs to inputs, and output a JSON execution flow definition.

---

## 6. Project Roadmap & Future Integration
1.  **Orchestrator Integration**: Wrap the Django API calls inside a multi-agent framework runtime (such as CrewAI or LangGraph) to automatically process the JSON DAG generated by the workflow designer.
2.  **LLM Parsing Layer**: Integrate the extraction prompt templates researched in [Prompting Techniques Python File/](file:///d:/Deployment%20Code%20FYP/form-automation-ubaid_code/Prompting%20Techniques%20Python%20File) to feed visual crops to LLMs (such as GPT-4o or Gemini Flash) for textual and contextual content extraction.
3.  **Real-Time Notifications**: Implement Django Channels (WebSockets) to handle the Notification Agent's triggers on client dashboards in real-time.
