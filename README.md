<div align="center">

# 🏥 ShareShifa

> **Live Demo:** [shareshifa.vercel.app](https://shareshifa101.vercel.app/)

### *Unlocking Hospital Capacity Through B2B Asset Sharing*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

<p align="center">
  <a href="#-the-problem--solution">Problem & Solution</a> •
  <a href="#-interactive-platform-workflow">Platform Workflow</a> •
  <a href="#-key-features">Key Features</a> •
  <a href="#-application-architecture">Architecture</a> •
  <a href="#-getting-started">Getting Started</a>
</p>

---

</div>

## 💡 The Problem & Solution

```
    TRADITIONAL APPROACH                         SHARESHIFA APPROACH
┌───────────────────────────┐               ┌───────────────────────────┐
│  Hospital B: Long Queues  │               │  Hospital B: Backlogged   │
│   & $10M+ Capital Spend   │               │   Patients Redirected     │
└─────────────┬─────────────┘               └─────────────┬─────────────┘
              │ (Years of Construction)                   │ (Instant API Booking)
              ▼                                           ▼
┌───────────────────────────┐               ┌───────────────────────────┐
│   New Facility Built      │               │ Hospital A: Idle Machine  │
│ (Hospital A Sitting Idle) │               │   Utilized Off-Peak       │
└───────────────────────────┘               └───────────────────────────┘
```

* **The Problem:** Hospitals face critical patient wait times alongside tight capital budgets. Meanwhile, multimillion-dollar assets (MRI suites, specialized labs, surgical beds) sit completely idle during off-peak windows at neighboring facilities.
* **The Solution:** Rather than moving heavy hardware or building costly new facilities, **ShareShifa moves the patient and their clinical data**. Hospital B routes patients into Hospital A's idle capacity, supported by automated credentialing passports, transport equity routing, and HL7 FHIR-compliant data transfer.

---

## 🔄 Interactive Platform Workflow
<div align="center">

  <img src="Gemini_Generated_Image_czga9yczga9yczga.jpg.jpeg" alt="ShareShifa Platform Workflow" width="100%" />

</div>

## ✨ Key Features

* **Real-time Resource Marketplace:** Browse and list available clinical assets across partner hospitals, including **Take-Home Diagnostics** (ventilators, pumps, monitors), **Patient Beds** (hospital beds, mattresses, mobility aids), and **Lab Services & Imaging** (CBC panels, PCR assays, specimen slots).
* **Smart Matching & Filtering:** Filter available medical equipment, beds, and diagnostic capacity by facility proximity, resource category, and clinical urgency.
* **Streamlined Onboarding & Credential Verification:** Structured 48-hour hospital registration workflow that verifies facility credentials, accreditation, and department capabilities before granting network access.
* **Pre-Dispatch Service Certification:** Lender certification workflow to verify equipment serviceability and lab specimen integrity before confirming transfers or dispatching resources.
* **Tiered Network Subscriptions:** Flexible monthly and annual subscription plans giving accredited facilities access to capacity-sharing, scheduling, and regional network coordination tools.
* **Live Impact & Allocation Analytics:** Real-time metrics tracking overall network activity, active allocations, listed resources, and total patients redirected.
---

## 🗺️ Application Architecture

```markdown
## 🗺️ Application Architecture

ShareShifa Navigation Flow
├── 🏠 Home                       -> Hero banner & live network impact metrics
├── ℹ️ About                       -> Mission, 4-step pathway & subscription plans
├── 🩺 Resource Categories        -> Filterable equipment, bed & lab listings
│   ├── Take-Home Diagnostics
│   ├── Patient Beds
│   └── Lab Services & Imaging
├── 🤝 Partner Network            -> Accredited facility directories & active counts
└── 📝 Register / Onboarding      -> 48-hour hospital credential verification request
