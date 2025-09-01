<h1 align="center"><strong>AI + n8n + Google Workspace:<br>From LinkedIn Post to E‑Signed Contract (with Slack)</strong></h1>

<p align="center">
  <a href="https://youtu.be/3dDX6E9vnis">
    <img src="https://img.youtube.com/vi/51Gd8R57q4w/0.jpg" alt="Youtube Video">
  </a>
</p>

<p align="center">
  <a href="https://youtu.be/3dDX6E9vnis">AI + n8n + Google Workspace: From LinkedIn Post to E‑Signed Contract (with Slack)</a>
</p>

## 🎬 Introduction

# Automated Lead Generation & Contract Management System

This project is a complete, end-to-end automation system designed to manage the entire lead lifecycle, from initial content creation to a final signed contract. It leverages the powerful orchestration of n8n combined with the native integration capabilities of Google Apps Script to create a robust and efficient CRM and sales pipeline.

## 💡 System Architecture

The system is built on two core components that work in tandem:

*   **n8n Workflows:** Acts as the central brain and orchestrator. It handles triggers, conditional logic, data transformation, and communication with external services like AI models and e-signature platforms.
*   **Google Apps Script:** Functions as a secure, dedicated API for your Google Workspace. It performs complex actions within Google Sheets, Docs, Forms, and Gmail that are more efficient and robust than direct API calls.

The process flows from marketing (A0), to lead capture (B0), to AI-powered qualification (C0), to automated contract generation (D0), and finally to signature status tracking (E0).

---

## 🔁 Flowchart
```mermaid
graph TD
    %% Starting Points
    MANUAL[Manual Content Creation]
    WEB[Website Lead Form]
    
    %% Content Generation Route
    MANUAL --> A0[A0: Generate Content]
    A0 --> GEMINI1[Google Gemini AI]
    GEMINI1 --> CONTENTLOG[Content Drafts Saved]
    
    %% Lead Processing Route
    WEB --> B0[B0: Capture Lead]
    B0 --> CRM[(CRM Database)]
    B0 --> PREFILL[Send Pre-filled Form]
    PREFILL --> LEAD_EMAIL[📧 Email to Lead]
    
    %% Form Submission Route
    LEAD_EMAIL --> FORM[Lead Fills Form]
    FORM --> C0[C0: AI Scoring]
    C0 --> GEMINI2[Google Gemini AI]
    
    %% Three-Way Routing Based on Score
    GEMINI2 --> DECISION{AI Score?}
    
    %% High Score Route (≥70)
    DECISION -->|High Score ≥70<br/>Qualified Lead| D0[D0: Generate Contract]
    D0 --> CONTRACT[Create Contract Doc & PDF]
    CONTRACT --> SIGNATURE[Send to Dropbox Sign]
    SIGNATURE --> SIGN_EMAIL[📧 Signature Request]
    SIGN_EMAIL --> E0[E0: Track Signature]
    E0 --> SIGNED[✅ Contract Signed]
    
    %% Medium Score Route (40-69)
    DECISION -->|Medium Score 40-69<br/>Needs Review| SLACK[💬 Alert Sales Team]
    
    %% Low Score Route (<40)
    DECISION -->|Low Score <40<br/>Not Qualified| NURTURE[📧 Send Nurture Email]
    
    %% Update CRM throughout
    C0 --> CRM
    D0 --> CRM
    E0 --> CRM
    
    %% Styling
    classDef startPoint fill:#e3f2fd,stroke:#1565c0,stroke-width:3px
    classDef workflow fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px
    classDef ai fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    classDef endpoint fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef decision fill:#ffebee,stroke:#c62828,stroke-width:2px
    classDef database fill:#e0f2f1,stroke:#00695c,stroke-width:2px
    
    class MANUAL,WEB startPoint
    class A0,B0,C0,D0,E0 workflow
    class GEMINI1,GEMINI2 ai
    class SIGNED,SLACK,NURTURE endpoint
    class DECISION decision
    class CRM database
```

## 🧩 Component Breakdown

### 1. Google Workspace

This is the foundational database and document hub for the entire system.

*   **Google Sheet ("CRM"):** The central source of truth.
    *   **`Leads` Sheet:** Tracks every potential customer, their status in the sales pipeline, their AI-generated score, and links to their contracts.
    *   **`Content` Sheet:** A queue for content ideas. You input topics and tones here to feed the AI content generator.
    *   **`Content_Log` Sheet:** A log of all AI-generated content, with a column for manual approval before posting.
    *   **`Debug_Log` Sheet:** An essential log where the Apps Script writes detailed status updates and error messages, making troubleshooting much easier.
*   **Google Form ("Needs Assessment"):** The canonical form sent to new leads to gather detailed qualification data.
*   **Google Doc ("Contract Template"):** A template with placeholders (e.g., `{{CLIENT_NAME}}`) that the system uses to generate personalized contracts.
*   **Google Drive Folder:** A dedicated folder where all generated contracts (both Doc and PDF versions) are stored.

### 2. Google Apps Script

The script bundle provides a secure interface for n8n to interact with your Google Workspace.

*   `WebApp.js`: The main entry point. It handles all incoming `doPost` requests from n8n, validates a security token, and routes the request to the correct function based on the `action` parameter.
*   `DocsUtil.js`: Contains the function to create a new Google Doc from the template, replace all placeholders with lead data, and save it as a PDF.
*   `FormsUtil.js`: Contains the function to generate a unique, pre-filled Google Form URL for each new lead.
*   `GmailUtil.js`: A simple utility to send emails via your Gmail account.
*   `Code.js`: Contains helper functions, including the critical `getScriptProp_` for securely retrieving secrets like your tokens and IDs.

### 3. n8n Workflows

These five workflows manage the entire automated process.

*   **A0 - Generate Draft Posts:** A manually triggered workflow that reads a topic from the `Content` sheet, uses Google Gemini to generate two LinkedIn post drafts, and saves them to the `Content_Log` for approval.
*   **B0 - Inbound Lead → Prefill → Email:** A webhook that listens for new leads (from the provided HTML form or your website). It saves the lead to the `Leads` sheet, calls the Apps Script to get a pre-filled form link, emails the link to the lead, and updates the lead's status to `FORM_SENT`.
*   **C0 - Form Response → Score → Qualify:** A trigger that watches the Form Responses sheet for new submissions. It uses Google Gemini to score the lead's answers. Based on the score, it follows a tiered logic:
    *   **High Score (>=70):** Automatically starts the D0 workflow.
    *   **Medium Score (40-69):** Sends a detailed alert to a Slack channel for manual sales review.
    *   **Low Score (<40):** Sends an automated nurture email with helpful resources.
*   **D0 - Contract → E-signature:** Triggered by C0 for qualified leads. It retrieves the lead's data, calls the Apps Script to generate the contract Doc and PDF, and then sends the PDF to Dropbox Sign for e-signature. It updates the lead's record with the contract URLs and signature request ID.
*   **E0 - E-signature Webhook → Status Update:** A webhook that listens for callbacks from Dropbox Sign. When a contract is signed, declined, or viewed, this workflow parses the event and updates the lead's status in the `Leads` sheet accordingly.

---

## ☑️ Prerequisites

Before you begin, you will need active accounts for the following services:
*   A Google Workspace (or personal Google) account.
*   An n8n instance (cloud or self-hosted).
*   A Dropbox Sign account (a free account is sufficient for sandbox testing).
*   A Slack workspace with permissions to add new applications.

---

## 🚀 Step-by-Step Setup Guide

Follow these steps in order to configure the entire system.

### Phase 1: Google Workspace Setup

1.  **Create a "CRM" Google Sheet:**
    *   Create a new Google Sheet named `CRM`.
    *   Create four tabs with the exact following names and headers in the first row:
        *   **`Leads`**
            | id | source | name | email | company | phone | status | formResponseUrl | score | contractDocUrl | contractPdfUrl | signatureRequestId | createdAt | updatedAt |
            |---|---|---|---|---|---|---|---|---|---|---|---|---|---|
        *   **`Content`**
            | postTemplateName | tone | targetAudience | callToAction | hashtags |
            |---|---|---|---|---|
        *   **`Content_Log`**
            | createdAt | text | postUrl | approved | linkedCampaign |
            |---|---|---|---|---|
        *   **`Debug_Log`**
            | Timestamp | Action | Payload |
            |---|---|---|
    *   Copy the ID of this spreadsheet from its URL (the long string between `/d/` and `/edit`).

2.  **Create the "Needs Assessment" Google Form:**
    *   Create a new Google Form.
    *   Add fields for: `Name`, `Email`, `Company`, `Budget`, `Timeline`, `UseCase`, `Notes`.
    *   **Crucially, add a final "Short answer" question and title it exactly `Record ID (Do Not Edit)`**. Add Description: "*This field is for internal tracking. Please do not change the value.*". This field will be used to track the lead ID.
    *   Go to the "Responses" tab and click the Google Sheets icon to link the form to a **new spreadsheet**.
    *   Open this new "Form Responses" spreadsheet and copy its ID from the URL.

3.  **Create the "Contract Template" Google Doc:**
    *   Create a new Google Doc to serve as your contract template.
    *   Write your contract text and use the following placeholders exactly as written:
        `{{CLIENT_NAME}}`, `{{COMPANY}}`, `{{SERVICE_PACKAGE}}`, `{{START_DATE}}`, `{{PRICE}}`, `{{CURRENCY}}`, `{{SCOPE_SUMMARY}}`
    *   Copy the ID of this document from its URL.

4.  **Create the "Contracts Output" Google Drive Folder:**
    *   Create a new folder in Google Drive. Name it something like `Generated Contracts`.
    *   Copy the ID of this folder from its URL (the string after `folders/`).

### Phase 2: External Services Setup

1.  **Configure Dropbox Sign:**
    *   Log in to your Dropbox Sign account.
    *   Go to **Settings -> API**.
    *   Enable **Test Mode**.
    *   Under "API KEY", click **Reveal Key** and copy your sandbox API key.
    *   Under "API WEBHOOKS", you will later add the URL from the n8n E0 workflow.

2.  **Configure Slack:**
    *   Go to [api.slack.com/apps](https://api.slack.com/apps).
    *   Create a new app from scratch for your workspace.
    *   In the "Add features and functionality" section, select **Incoming Webhooks**.
    *   Activate Incoming Webhooks and click **Add New Webhook to Workspace**.
    *   Select the channel where you want alerts to be posted (e.g., `#leads-for-review`) and click **Allow**.
    *   Copy the generated **Webhook URL**. It will start with `https://hooks.slack.com/...`.

### Phase 3: Google Apps Script Deployment

1.  **Create the Script Project:**
    *   Go to [script.google.com](https://script.google.com) and create a new project.
    *   Create six script files and name them exactly: `WebApp.js`, `Code.js`, `DocsUtil.js`, `FormsUtil.js`, `GmailUtil.js`, `appsscript.json`.
    *   Copy the content from the provided files into their corresponding script editor files.

2.  **Set Script Properties:**
    *   Click the **Project Settings** (⚙️) icon.
    *   Scroll down to **Script Properties** and click **Add script property**.
    *   Add the properties listed in `script_properties_to_set.txt`, filling in the values you gathered in Phase 1:
        *   `CRM_SPREADSHEET_ID`: (The ID of your main CRM Sheet)
        *   `DEFAULT_SENDER_CC`: (Optional, an email address to CC)
        *   `DOC_TEMPLATE_FILE_ID`: (The ID of your contract template)
        *   `DRIVE_OUTPUT_FOLDER_ID`: (The ID of your output folder)
        *   `WEBHOOK_TOKEN`: (Create a strong, random string, e.g., a UUID)

3.  **Deploy as a Web App:**
    *   Click the **Deploy** button > **New deployment**.
    *   For "Select type," choose **Web app**.
    *   For "Who has access," select **Anyone**.
    *   Click **Deploy**. You will need to authorize the script's permissions.
    *   Copy the generated **Web app URL**.

### Phase 4: n8n Configuration & Finalization

1.  **Create a Master Configuration Checklist:**
    *   Use the `Master_Placeholder_checklist.txt` file as a template and fill it out with all your actual IDs, URLs, and tokens. This will be your guide.

2.  **Create n8n Credentials:**
    *   In n8n, go to **Credentials** and create the following:
        *   **Google Sheets:** Create a credential using OAuth2. Name it `MyGoogleSheets`.
        *   **Google Gemini (PaLM) API:** Create a credential with your Google AI API key. Name it `MyGoogleGemini`.
        *   **HTTP Basic Auth:** Create a credential for Dropbox Sign.
            *   **Name:** `DropboxSignSandbox`
            *   **User:** (Paste your Dropbox Sign sandbox API key here)
            *   **Password:** (Leave this field blank)

3.  **Import and Configure Workflows:**
    *   Import all five n8n workflow JSON files.
    *   Go through each workflow and methodically replace all placeholder values and connect your credentials. Pay close attention to:
        *   **All Google Sheets nodes:** Set the correct Sheet ID and select your `MyGoogleSheets` credential.
        *   **All AI nodes (Gemini):** Select your `MyGoogleGemini` credential.
        *   **All HTTP Request nodes pointing to Apps Script:** Use your Web App URL and `WEBHOOK_TOKEN`.
        *   **C0 - Slack Node:** Select the correct channel.
        *   **D0 - E-signature Node:** Set the URL to the Dropbox Sign endpoint (`https://api.hellosign.com/v3/signature_request/send`) and select your `DropboxSignSandbox` credential.

### Phase 5: Activation and Testing

1.  **Activate Workflows:**
    *   In the n8n dashboard, activate the following workflows by toggling them on: **B0**, **C0**, and **E0**.
    *   Copy the **Production URL** from the E0 webhook and add it to your Dropbox Sign API Webhooks settings.

2.  **End-to-End Test:**
    *   **A0:** Run the A0 workflow manually and check `Content_Log` for new drafts.
    *   **B0:** Open the `Landing_Page_Form.html` file in a browser. The webhook URL should already be configured. Submit the form. Check your email for the pre-filled link and check the `Leads` sheet for a new entry with status `FORM_SENT`.
    *   **C0:** Click the link from the email and submit the Google Form with data that will result in a high score. Wait up to 5 minutes.
    *   **D0:** Check that the lead's status updates to `CONTRACT_SENT` and that you receive a signature request email from Dropbox Sign.
    *   **E0:** Sign the document in the Dropbox Sign sandbox. Check the `Leads` sheet again to confirm the status is now `SIGNED`.

You have now fully deployed and tested the entire automation suite.

---

## 🗂️ Project File Structure
```
.
├── Configuration/
│   └── Master_Placeholder_checklist.txt    # A master list to fill in with all your IDs, URLs, and tokens.
|
├── Google_Apps_Script/
│   ├── WebApp.js                         # Handles all incoming n8n requests and routes them.
│   ├── Code.js                           # Contains helper functions for logging and script properties.
│   ├── DocsUtil.js                       # Utility for creating contracts from Google Doc templates.
│   ├── FormsUtil.js                      # Utility for generating pre-filled Google Form URLs.
│   ├── GmailUtil.js                      # Utility for sending emails via the user's Gmail account.
│   └── appsscript.json                   # Manifest file for setting OAuth scopes and web app permissions.
|
├── Google_Workspace_Assets/
│   ├── CRM Spreadsheet.ods                 # The main spreadsheet for all data.
│   ├── Service Agreement Template.odt      # The template for generating contracts.
│   ├── Needs_Assessment_Form.pdf           # The form for lead qualification.
│   └── Form Responses.ods                  # Created by google form. 
│
├── n8n_Workflows/
│   ├── a0_Generate_Draft_Posts.json        # (A0) Manually runs AI to create content drafts.
│   ├── b0_Inbound-Lead_Prefill_Email.json  # (B0) Captures new leads and sends a pre-filled form.
│   ├── c0_Form-Response_Score_Qualify.json # (C0) Scores form responses and routes leads.
│   ├── d0_Contract_E-signature.json        # (D0) Generates and sends contracts for qualified leads.
│   └── e0_E-signature-Webhook_Status-Update.json # (E0) Listens for signature status updates.
│
├── Testing/
│   └── Landing_Page_Form.html              # A simple HTML form to test the B0 lead capture webhook.
│
├── Flowchart.jpg   # The flowchart of the system in jpeg format.
└── README.md       # The main project documentation file.
```