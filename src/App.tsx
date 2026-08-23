import { useState, useEffect } from "react";
import { supabase } from './lib/supabaseClient';
import photo from '/upscalemedia-transformed.png';
// ─── Types ────────────────────────────────────────────────────────────────────

type Screen =
  | "home"
  | "partners"
  | "register"
  | "login"
  | "chooseplan" 
  | "dashboard"
  | "inventory"
  | "marketplace"
  | "requests"
  | "allocations";


// 1. Missing Interface Definition
export interface MarketItem {
  id: string;
  hospital: string;
  resource: string;
  category: string;
  distance: number; // in miles/km
  responseTime: string; // e.g., "15 mins" or "1 hour"
  certified: boolean;
  staffAvailable: boolean;
  quantity: number;
}



interface PartnerHospital {
  id: string;
  name: string;
  location: string;
  type: string;
  specialties: string[];
  totalResources: number;
  activeAllocations: number;
  verified: boolean;
  distance?: number;
  responseTime?: string;
}

interface ResourceItem {
  id: string;
  category: "devices" | "linen" | "lab" ;
  name: string;
  quantity: number;
  unit: string;
  condition: "Serviceable" | "Fair" | "Requires Inspection";
  certified: boolean;
  available: boolean;
  lastInspected: string;
  price?: string; 
}

interface IncomingRequest {
  id: string;
  requestingHospital: string;
  resource: string;
  quantity: number;
  urgency: "Routine" | "Urgent" | "Critical";
  patientContext: string;
  requestedAt: string;
  status: "Pending" | "Accepted" | "Declined" | "Certifying";
  staffRequired: boolean;
}

interface ActiveAllocation {
  id: string;
  direction: "outbound" | "inbound";
  partnerHospital: string;
  resource: string;
  quantity: number;
  status: "Confirmed" | "In Transit" | "Active" | "Completed";
  startDate: string;
  staffDeployed: boolean;
  patientRef?: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────
// 3. Mock Items Array (Replace with API fetch or props as needed)
const items: MarketItem[] = [
  {
    id: "1",
    hospital: "Lakeview General",
    resource: "Ventilator (PCR-Ready)",
    category: "Respiratory",
    distance: 4.2,
    responseTime: "10 mins",
    certified: true,
    staffAvailable: true,
    quantity: 3,
  },
  {
    id: "2",
    hospital: "St. Jude Medical Center",
    resource: "ICU Bed",
    category: "Inpatient",
    distance: 12.8,
    responseTime: "45 mins",
    certified: true,
    staffAvailable: false,
    quantity: 12,
  },
  {
    id: "3",
    hospital: "Metro Health Hub",
    resource: "Dialysis Unit",
    category: "Renal",
    distance: 8.5,
    responseTime: "20 mins",
    certified: true,
    staffAvailable: true,
    quantity: 2,
  },
  {
    id: "4",
    hospital: "Northside Community Hospital",
    resource: "Portable X-Ray Machine",
    category: "Imaging",
    distance: 18.1,
    responseTime: "30 mins",
    certified: false,
    staffAvailable: true,
    quantity: 5,
  },
];

const PARTNER_HOSPITALS: PartnerHospital[] = [
  {
    id: "h1",
    name: "St. Raphael Medical Centre",
    location: "Westlands",
    type: "Tertiary Referral Hospital",
    specialties: ["Cardiology", "Neurology", "Oncology"],
    totalResources: 42,
    activeAllocations: 5,
    verified: true,
    distance: 3.2,
    responseTime: "< 2 hrs",
  },
  {
    id: "h2",
    name: "Unity General Hospital",
    location: "Kilimani",
    type: "General District Hospital",
    specialties: ["General Surgery", "Paediatrics", "Obstetrics"],
    totalResources: 28,
    activeAllocations: 3,
    verified: true,
    distance: 6.7,
    responseTime: "< 4 hrs",
  },
  {
    id: "h3",
    name: "Crescent Specialist Hospital",
    location: "Karen",
    type: "Specialist Hospital",
    specialties: ["Orthopaedics", "ENT", "Ophthalmology"],
    totalResources: 19,
    activeAllocations: 2,
    verified: true,
    distance: 12.4,
    responseTime: "< 6 hrs",
  },
  {
    id: "h4",
    name: "Lakeview Medical Institute",
    location: "Gigiri",
    type: "Teaching & Research Hospital",
    specialties: ["Infectious Disease", "Haematology", "Nephrology"],
    totalResources: 55,
    activeAllocations: 9,
    verified: true,
    distance: 8.1,
    responseTime: "< 3 hrs",
  },
  {
    id: "h5",
    name: "Palm Court Clinic & Hospital",
    location: "Lavington",
    type: "Private General Hospital",
    specialties: ["Internal Medicine", "Dermatology", "Gynaecology"],
    totalResources: 11,
    activeAllocations: 1,
    verified: false,
    distance: 5.5,
    responseTime: "< 8 hrs",
  },
];

const INVENTORY: ResourceItem[] = [
  {
    id: "r1",
    category: "devices",
    name: "Portable Mechanical Ventilator (Philips V60)",
    quantity: 2,
    unit: "units",
    condition: "Serviceable",
    certified: true,
    available: true,
    lastInspected: "2026-08-10",
  },
  {
    id: "r2",
    category: "devices",
    name: "Infusion Pump — Multi-Channel",
    quantity: 5,
    unit: "units",
    condition: "Serviceable",
    certified: true,
    available: true,
    lastInspected: "2026-08-15",
  },
  {
    id: "r3",
    category: "linen",
    name: "Hospital Bed with Pressure-Relief Mattress",
    quantity: 8,
    unit: "beds",
    condition: "Serviceable",
    certified: false,
    available: true,
    lastInspected: "2026-07-30",
  },
  {
    id: "r4",
    category: "linen",
    name: "Patient Linen Bundle (Full Set per Bed)",
    quantity: 40,
    unit: "sets",
    condition: "Serviceable",
    certified: false,
    available: true,
    lastInspected: "2026-08-01",
  },
  {
    id: "r5",
    category: "lab",
    name: "Complete Blood Count (CBC) Panels",
    quantity: 200,
    unit: "assays",
    condition: "Serviceable",
    certified: true,
    available: true,
    lastInspected: "2026-08-20",
  },
  {
    id: "r6",
    category: "lab",
    name: "Blood Culture Processing — Aerobic & Anaerobic",
    quantity: 50,
    unit: "sample slots",
    condition: "Serviceable",
    certified: true,
    available: false,
    lastInspected: "2026-08-18",
  },
];

const INCOMING_REQUESTS: IncomingRequest[] = [
  {
    id: "req1",
    requestingHospital: "Unity General Hospital",
    resource: "Portable Mechanical Ventilator (Philips V60)",
    quantity: 1,
    urgency: "Critical",
    patientContext: "Post-operative respiratory failure — ICU bed 4",
    requestedAt: "2026-08-22 09:14",
    status: "Pending",
    staffRequired: false,
  },
  {
    id: "req2",
    requestingHospital: "Palm Court Clinic & Hospital",
    resource: "Complete Blood Count (CBC) Panels",
    quantity: 30,
    urgency: "Urgent",
    patientContext: "Haematology screening batch — 3 admitted patients",
    requestedAt: "2026-08-22 10:42",
    status: "Pending",
    staffRequired: false,
  },
  {
    id: "req3",
    requestingHospital: "Crescent Specialist Hospital",
    resource: "Hospital Bed with Pressure-Relief Mattress",
    quantity: 2,
    urgency: "Routine",
    patientContext: "Orthopaedic ward overflow — planned admissions",
    requestedAt: "2026-08-21 16:30",
    status: "Accepted",
    staffRequired: false,
  },
];

const ACTIVE_ALLOCATIONS: ActiveAllocation[] = [
  {
    id: "al1",
    direction: "outbound",
    partnerHospital: "Unity General Hospital",
    resource: "Infusion Pump — Multi-Channel",
    quantity: 2,
    status: "Active",
    startDate: "2026-08-19",
    staffDeployed: false,
    patientRef: "UGH/2026/1147",
  },
  {
    id: "al2",
    direction: "inbound",
    partnerHospital: "Lakeview Medical Institute",
    resource: "Blood Culture Processing — Aerobic & Anaerobic",
    quantity: 20,
    status: "In Transit",
    startDate: "2026-08-22",
    staffDeployed: true,
    patientRef: "LMI/2026/0831",
  },
  {
    id: "al3",
    direction: "outbound",
    partnerHospital: "Crescent Specialist Hospital",
    resource: "Hospital Bed with Pressure-Relief Mattress",
    quantity: 2,
    status: "Confirmed",
    startDate: "2026-08-22",
    staffDeployed: false,
    patientRef: "CSH/2026/0552",
  },
];

// ─── Utility ──────────────────────────────────────────────────────────────────

const categoryLabel: Record<string, string> = {
  devices: "TAKE-HOME Diagnostics",
  linen: "Patient beds",
  lab: "Lab services & imaging",
};

const categoryIcon: Record<string, string> = {
  devices: "🩺",
  linen: "🛏️",
  lab: "🔬",
};

const urgencyColor: Record<string, string> = {
  Routine: "bg-blue-100 text-blue-800",
  Urgent: "bg-amber-100 text-amber-800",
  Critical: "bg-red-100 text-red-800",
};

const statusColor: Record<string, string> = {
  Confirmed: "bg-sky-100 text-sky-800",
  "In Transit": "bg-purple-100 text-purple-800",
  Active: "bg-teal-100 text-teal-800",
  Completed: "bg-gray-100 text-gray-600",
};

// ─── Components ───────────────────────────────────────────────────────────────
function ChoosePlanPage({ hospitalId, onPlanChosen }: { hospitalId: string; onPlanChosen: () => void }) {
  const [plans, setPlans] = useState<{ id: string; name: string; price_per_month: number; description: string }[]>([]);
  const [selecting, setSelecting] = useState<string | null>(null);

  useEffect(() => {
    supabase.from("subscription_plans").select("*").then(({ data }) => {
      if (data) setPlans(data);
    });
  }, []);

  const choosePlan = async (planId: string) => {
    setSelecting(planId);
    await supabase.from("hospital_subscriptions").insert({
      hospital_id: hospitalId,
      plan_id: planId,
      status: "active", // faked — no real payment for the demo
    });
    onPlanChosen();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
      <SectionHeading
        title="Choose Your Plan"
        sub="Select a subscription tier to activate your hospital's network access."
      />
      <div className="grid sm:grid-cols-3 gap-5">
        {plans.map((plan) => (
          <div key={plan.id} className="bg-white rounded-xl border border-[#d8e3ef] p-6 flex flex-col">
            <h3 className="font-display font-semibold text-[#1a3a5c] text-lg mb-1">{plan.name}</h3>
            <div className="text-2xl font-bold text-[#1a3a5c] mb-2">${plan.price_per_month}<span className="text-sm font-normal text-[#6b7a8f]">/mo</span></div>
            <p className="text-xs text-[#6b7a8f] mb-4 flex-1">{plan.description}</p>
            <button
              onClick={() => choosePlan(plan.id)}
              disabled={selecting === plan.id}
              className="bg-[#1a3a5c] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#234872] transition-colors disabled:opacity-50"
            >
              {selecting === plan.id ? "Activating…" : "Select Plan"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
function Badge({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}

function SectionHeading({
  title,
  sub,
}: {
  title: string;
  sub?: string;
}) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl text-navy font-display font-semibold">{title}</h2>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
  );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────

function TopNav({
  screen,
  setScreen,
  loggedIn,
  hospitalName,
  onLogout,
  onCheckin,
  checkinDone,
}: {
  screen: Screen;
  setScreen: (s: Screen) => void;
  loggedIn: boolean;
  hospitalName: string;
  onLogout: () => void;
  onCheckin?: () => void;
  checkinDone?: boolean;
}) {
  return (
    <header className="bg-white border-b border-[#d8e3ef] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => setScreen("home")}
          className="flex items-center gap-3 group"
        >
         <div className="w-24 h-18 flex-shrink-0">
  <img src={photo} className="w-full h-full object-contain" alt="Share Shifa logo" />
         </div>
          <div className="leading-tight">
            <div className="font-display font-semibold text-[#1a3a5c] text-base tracking-tight">
              Share Shifa
            </div>
            <div className="text-[10px] text-[#6b7a8f] tracking-wide uppercase">
              Clinical Resource Network
            </div>
          </div>
        </button>

        {/* Nav links */}
        {!loggedIn ? (
          <nav className="hidden md:flex items-center gap-6 text-sm text-[#6b7a8f]">
            <button
              onClick={() => setScreen("home")}
              className={`hover:text-[#1a3a5c] transition-colors ${screen === "home" ? "text-[#1a3a5c] font-medium" : ""}`}
            >
              Home
            </button>
            <button
              onClick={() => setScreen("partners")}
              className={`hover:text-[#1a3a5c] transition-colors ${screen === "partners" ? "text-[#1a3a5c] font-medium" : ""}`}
            >
              Partner Hospitals
            </button>
          </nav>
        ) : (
          <nav className="hidden md:flex items-center gap-1 text-sm">
            {(
              [
                ["dashboard", "Dashboard"],
                ["inventory", "My Inventory"],
                ["marketplace", "Browse Resources"],
                ["requests", "Incoming Requests"],
                ["allocations", "Active Allocations"],
              ] as [Screen, string][]
            ).map(([s, label]) => (
              <button
                key={s}
                onClick={() => setScreen(s)}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  screen === s
                    ? "bg-[#e8f1fb] text-[#1a3a5c] font-medium"
                    : "text-[#6b7a8f] hover:text-[#1a3a5c] hover:bg-[#f4f7fb]"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        )}

        {/* Right actions */}
        <div className="flex items-center gap-3">
          {loggedIn ? (
            <>
              {onCheckin && (
                <button
                  onClick={onCheckin}
                  className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors ${checkinDone ? "border-[#1a7c6e] text-[#1a7c6e] bg-[#e6f4f1]" : "border-amber-400 text-amber-700 bg-amber-50 animate-pulse"}`}
                >
                  {checkinDone ? "✓ Checked In" : "⚠ Daily Check-in"}
                </button>
              )}
              <span className="hidden sm:block text-sm text-[#6b7a8f]">
                {hospitalName}
              </span>
              <button
                onClick={onLogout}
                className="text-sm text-[#6b7a8f] hover:text-[#1a3a5c] border border-[#d8e3ef] px-3 py-1.5 rounded-lg transition-colors"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setScreen("login")}
                className="text-sm text-[#2d7dd2] hover:text-[#1a3a5c] transition-colors"
              >
                Log In
              </button>
              <button
                onClick={() => setScreen("register")}
                className="text-sm bg-[#1a3a5c] text-white px-4 py-1.5 rounded-lg hover:bg-[#234872] transition-colors"
              >
                Register Hospital
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

// ─── Homepage ─────────────────────────────────────────────────────────────────

function HomePage({ setScreen }: { setScreen: (s: Screen) => void }) {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <span className="inline-block bg-[#e8f1fb] text-[#2d7dd2] text-xs font-medium px-3 py-1 rounded-full mb-4 tracking-wide uppercase">
            Inter-Hospital Resource Network
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1a3a5c] leading-tight mb-5">
            Advancing Patient Care Through Shared Clinical Resources
          </h1>
          <p className="text-[#6b7a8f] text-base leading-relaxed mb-8 max-w-lg">
            Share Shifa is a trusted inter-hospital platform enabling accredited
            partner facilities to allocate unused medical devices, patient
            accommodation units, diagnostic services,
            so patients reach the right care, faster.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setScreen("register")}
              className="bg-[#1a3a5c] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#234872] transition-colors"
            >
              Join the Network
            </button>
            <button
              onClick={() => setScreen("partners")}
              className="border border-[#d8e3ef] text-[#1a3a5c] px-6 py-3 rounded-lg font-medium hover:bg-[#f4f7fb] transition-colors"
            >
              View Partner Hospitals
            </button>
          </div>
          <div className="mt-8 flex gap-8 text-sm text-[#6b7a8f]">
            <div>
              <div className="font-display text-2xl font-bold text-[#1a3a5c]">
                5
              </div>
              <div>Partner Hospitals</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-[#1a3a5c]">
                155
              </div>
              <div>Resources Listed</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-[#1a3a5c]">
                94
              </div>
              <div>Patients Redirected</div>
            </div>
          </div>
        </div>
        <div className="relative">
          <div className="rounded-2xl overflow-hidden shadow-sm bg-[#e8f1fb]">
            <img
              src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=700&h=520&fit=crop&auto=format"
              alt="Doctor in white coat warmly consulting with a patient in a clinic"
              className="w-full h-80 object-cover"
            />
          </div>
          <div className="absolute -bottom-4 -left-4 bg-white rounded-xl shadow-md border border-[#d8e3ef] p-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[#1a7c6e] rounded-full animate-pulse"></div>
              <span className="text-[#1a3a5c] font-medium">Network Active</span>
            </div>
            <div className="text-[#6b7a8f] text-xs mt-0.5">
              3 allocations in progress today
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#f4f7fb] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-[#1a3a5c]">
              How It Works
            </h2>
            <p className="mt-2 text-[#6b7a8f] max-w-xl mx-auto">
              A streamlined pathway from resource availability to patient care.
            </p>
          </div>
          <div className="grid sm:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Register & Onboard",
                desc: "Your hospital applies to join the network. Our team verifies credentials, accreditation status, and department capabilities before granting network access.",
                icon: "🏥",
              },
              {
                step: "02",
                title: "Choose Subscription Plan",
                desc: "Select a monthly or annual network subscription that fits your hospital. Your plan gives your facility access to the capacity-sharing network, resource matching, scheduling, and network coordination tools.",
                icon: "💳",
                
              },
              {
                step: "03",
                title: "List or Browse Resources",
                desc: "Lender hospitals log available clinical assets — devices, accommodation units,or diagnostic capacity. Borrowing hospitals filter by proximity, category, and urgency.",
                icon: "📋",
                
              },
              {
                step: "04",
                title: "Confirm, Allocate & Care",
                desc: "The lender certifies equipment serviceability or lab condition integrity before confirming. The patient is redirected or the resource is dispatched — care is expedited.",
                icon: "✅",
              }
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-xl p-6 border border-[#d8e3ef]"
              >
                <div className="text-3xl mb-3">{item.icon}</div>
                <div className="text-xs font-mono text-[#2d7dd2] font-semibold mb-1">
                  STEP {item.step}
                </div>
                <h3 className="font-display font-semibold text-[#1a3a5c] text-lg mb-2">
                  {item.title}
                </h3>
                <p className="text-[#6b7a8f] text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resource categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl font-bold text-[#1a3a5c]">
              Resource Categories
            </h2>
            <p className="mt-2 text-[#6b7a8f]">
              Three pillars of inter-hospital clinical support
            </p>
          </div>
          <div className="grid sm:grid-cols-3 lg:grid-cols-3 gap-5">
            {[
              {
                cat: "devices",
                count: "36 items",
                desc: "Ventilators, infusion pumps, monitors, surgical kits, imaging peripherals",
              },
              {
                cat: "linen",
                count: "48 items",
                desc: "Hospital beds, pressure-relief mattresses, patient linen bundles, mobility aids",
              },
              {
                cat: "lab",
                count: "71 items",
                desc: "CBC panels, blood culture processing, PCR assays, urinalysis, specimen slots",
              },
            ].map((item) => (
              <div
                key={item.cat}
                className="bg-white border border-[#d8e3ef] rounded-xl p-5 hover:border-[#2d7dd2] transition-colors cursor-pointer group"
                onClick={() => setScreen("marketplace")}
              >
                <div className="text-3xl mb-3">{categoryIcon[item.cat]}</div>
                <div className="font-display font-semibold text-[#1a3a5c] text-sm mb-1 leading-snug">
                  {categoryLabel[item.cat]}
                </div>
                <div className="text-xs text-[#2d7dd2] font-medium mb-2">
                  {item.count} available
                </div>
                <p className="text-xs text-[#6b7a8f] leading-relaxed">
                  {item.desc}
                </p>
                <div className="mt-3 text-xs text-[#2d7dd2] group-hover:underline">
                  Browse →
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partner hospitals preview */}
      <section className="bg-[#f4f7fb] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#1a3a5c]">
                Our Partner Network
              </h2>
              <p className="mt-1 text-[#6b7a8f] text-sm">
                Accredited facilities actively sharing resources
              </p>
            </div>
            <button
              onClick={() => setScreen("partners")}
              className="text-sm text-[#2d7dd2] hover:underline"
            >
              View all →
            </button>
          </div>
          <div className="grid sm:grid-cols-3 gap-5">
            {PARTNER_HOSPITALS.slice(0, 3).map((h) => (
              <div
                key={h.id}
                className="bg-white rounded-xl border border-[#d8e3ef] p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-[#e8f1fb] flex items-center justify-center text-[#2d7dd2] font-bold font-display text-sm">
                    {h.name.split(" ")[0][0]}
                    {h.name.split(" ")[1]?.[0] ?? ""}
                  </div>
                  {h.verified && (
                    <Badge
                      label="✓ Verified"
                      className="bg-[#e6f4f1] text-[#1a7c6e]"
                    />
                  )}
                </div>
                <div className="font-display font-semibold text-[#1a3a5c] text-sm mb-0.5">
                  {h.name}
                </div>
                <div className="text-xs text-[#6b7a8f] mb-3">
                  {h.location} · {h.type}
                </div>
                <div className="flex gap-3 text-xs text-[#6b7a8f]">
                  <span>
                    <strong className="text-[#1a3a5c]">
                      {h.totalResources}
                    </strong>{" "}
                    resources
                  </span>
                  <span>
                    <strong className="text-[#1a3a5c]">
                      {h.activeAllocations}
                    </strong>{" "}
                    active
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-display text-3xl font-bold text-[#1a3a5c] mb-4">
            Ready to join the network?
          </h2>
          <p className="text-[#6b7a8f] mb-6">
            Submit your hospital's registration request. Our team will review
            your credentials and notify you within 48 hours.
          </p>
          <button
            onClick={() => setScreen("register")}
            className="bg-[#1a3a5c] text-white px-8 py-3 rounded-lg font-medium hover:bg-[#234872] transition-colors"
          >
            Register Your Hospital
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#d8e3ef] py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#6b7a8f]">
          <div className="font-display font-semibold text-[#1a3a5c]">
            Share Shifa — Clinical Resource Network
          </div>
          <div>
            &copy; 2026 Share Shifa. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Partners Directory ───────────────────────────────────────────────────────

function PartnersPage({ setScreen }: { setScreen: (s: Screen) => void }) {
  const [search, setSearch] = useState("");
  const filtered = PARTNER_HOSPITALS.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.location.toLowerCase().includes(search.toLowerCase()) ||
      h.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <SectionHeading
        title="Partner Hospital Directory"
        sub="All accredited facilities currently active on the Share Shifa network"
      />
      <div className="mb-6 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by name, location, or type…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-[#d8e3ef] rounded-lg px-4 py-2.5 text-sm text-[#1a2533] bg-white focus:outline-none focus:border-[#2d7dd2]"
        />
        <button
          onClick={() => setScreen("register")}
          className="bg-[#1a3a5c] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#234872] transition-colors whitespace-nowrap"
        >
          + Apply to Join
        </button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((h) => (
          <div
            key={h.id}
            className="bg-white rounded-xl border border-[#d8e3ef] p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#e8f1fb] flex items-center justify-center font-display font-bold text-[#2d7dd2] text-sm">
                {h.name.split(" ")[0][0]}
                {h.name.split(" ")[1]?.[0] ?? ""}
              </div>
              <div className="flex flex-col items-end gap-1">
                {h.verified ? (
                  <Badge
                    label="✓ Verified"
                    className="bg-[#e6f4f1] text-[#1a7c6e]"
                  />
                ) : (
                  <Badge
                    label="Pending Verification"
                    className="bg-amber-50 text-amber-700"
                  />
                )}
              </div>
            </div>
            <h3 className="font-display font-semibold text-[#1a3a5c] text-base mb-0.5">
              {h.name}
            </h3>
            <p className="text-xs text-[#6b7a8f] mb-3">
              {h.location} · {h.type}
            </p>
            <div className="flex flex-wrap gap-1 mb-4">
              {h.specialties.map((s) => (
                <span
                  key={s}
                  className="bg-[#f4f7fb] text-[#6b7a8f] text-xs px-2 py-0.5 rounded"
                >
                  {s}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs mb-4">
              <div className="bg-[#f4f7fb] rounded-lg p-2">
                <div className="font-semibold text-[#1a3a5c] text-sm">
                  {h.totalResources}
                </div>
                <div className="text-[#6b7a8f]">Resources</div>
              </div>
              <div className="bg-[#f4f7fb] rounded-lg p-2">
                <div className="font-semibold text-[#1a3a5c] text-sm">
                  {h.activeAllocations}
                </div>
                <div className="text-[#6b7a8f]">Active</div>
              </div>
              <div className="bg-[#f4f7fb] rounded-lg p-2">
                <div className="font-semibold text-[#1a3a5c] text-sm">
                  {h.responseTime}
                </div>
                <div className="text-[#6b7a8f]">Response</div>
              </div>
            </div>
            <button
              onClick={() => setScreen("marketplace")}
              className="w-full text-center text-sm text-[#2d7dd2] border border-[#d8e3ef] rounded-lg py-2 hover:bg-[#e8f1fb] transition-colors"
            >
              View Available Resources
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Registration ─────────────────────────────────────────────────────────────

function RegisterPage({ setScreen }: { setScreen: (s: Screen) => void }) {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [newHospitalId, setNewHospitalId] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [form, setForm] = useState({
  name: "",
  regNo: "",
  type: "",
  address: "",
  departments: [] as string[],
  deptInput: "",
  adminName: "",
  adminEmail: "",
  adminPhone: "",
  tempPassword: "",
  billingCycle: "monthly",
});

  const hospitalTypes = [
    "Tertiary Referral Hospital",
    "General District Hospital",
    "Specialist Hospital",
    "Teaching & Research Hospital",
    "Private General Hospital",
    "Mission / Faith-Based Hospital",
    "Level 4 County Hospital",
  ];

  const addDept = () => {
    if (form.deptInput.trim()) {
      setForm((f) => ({
        ...f,
        departments: [...f.departments, f.deptInput.trim()],
        deptInput: "",
      }));
    }
  };

const removeDept = (d: string) =>
  setForm((f) => ({ ...f, departments: f.departments.filter((x) => x !== d) }));

const handleFinalSubmit = async () => {
  setRegisterError("");

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: form.adminEmail,
    password: form.tempPassword,
  });

  if (authError) {
    setRegisterError(authError.message);
    return;
  }

  const { data: hospitalData, error: insertError } = await supabase
    .from("hospitals")
    .insert({
      name: form.name,
      location: form.address,
      type: form.type,
      user_id: authData.user?.id,
    })
    .select()
    .single();

  if (insertError) {
    setRegisterError(insertError.message);
    return;
  }

  setNewHospitalId(hospitalData.id);
  setSubmitted(true);
};

if (submitted) {
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center">
      <div className="text-5xl mb-4">✓</div>

      <h2 className="font-display text-2xl font-bold text-[#1a3a5c]">
        Application Submitted
      </h2>

      <p className="text-[#6b7a8f] text-sm mt-2">
        Your hospital has been registered successfully. Our team will review
        your application and activate your network subscription.
      </p>

      <button
        onClick={() => setScreen("login")}
        className="mt-6 bg-[#1a3a5c] text-white px-6 py-2.5 rounded-lg text-sm font-medium"
      >
        Continue to Login
      </button>
    </div>
  );
}
  

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <SectionHeading
        title="Register Your Hospital"
        sub="Complete the form below to apply for network membership. All fields are required."
      />

      {/* Stepper */}
      <div className="flex items-center gap-2 mb-8">
        {[
          [1, "Facility Details"],
          [2, "Departments"],
          [3, "Administrative Contact"],
          [4, "Choose Plan"],
        ].map(([n, label]) => (
          <div key={n} className="flex items-center gap-2 flex-1">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                step >= Number(n)
                  ? "bg-[#1a3a5c] text-white"
                  : "bg-[#e8f1fb] text-[#6b7a8f]"
              }`}
            >
              {n}
            </div>
            <span
              className={`text-xs hidden sm:block ${step === Number(n) ? "text-[#1a3a5c] font-medium" : "text-[#6b7a8f]"}`}
            >
              {label}
            </span>
            {Number(n) < 4 && (
              <div className="flex-1 h-px bg-[#d8e3ef] mx-1 hidden sm:block" />
            )}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#d8e3ef] p-6 space-y-4">
        {step === 1 && (
          <>
            <div>
              <label className="text-sm font-medium text-[#1a2533] block mb-1">
                Hospital / Facility Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2d7dd2]"
                placeholder="e.g. St. Raphael Medical Centre"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-[#1a2533] block mb-1">
                Facility Registration Number
              </label>
              <input
                type="text"
                value={form.regNo}
                onChange={(e) => setForm((f) => ({ ...f, regNo: e.target.value }))}
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2d7dd2]"
                placeholder="MOH/FRN/XXXX/YYYY"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-[#1a2533] block mb-1">
                Facility Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2d7dd2] bg-white"
              >
                <option value="">Select facility type…</option>
                {hospitalTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-[#1a2533] block mb-1">
                Physical Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2d7dd2]"
                placeholder="Street, Area, County"
              />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-sm text-[#6b7a8f]">
              List all clinical departments your facility operates. These define
              which resource categories you can offer or request.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.deptInput}
                onChange={(e) => setForm((f) => ({ ...f, deptInput: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && addDept()}
                className="flex-1 border border-[#d8e3ef] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2d7dd2]"
                placeholder="e.g. Cardiology, ICU, Radiology…"
              />
              <button
                onClick={addDept}
                className="bg-[#1a3a5c] text-white px-4 py-2.5 rounded-lg text-sm hover:bg-[#234872] transition-colors"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2 min-h-[60px] p-3 bg-[#f4f7fb] rounded-lg">
              {form.departments.length === 0 && (
                <span className="text-xs text-[#6b7a8f]">
                  No departments added yet
                </span>
              )}
              {form.departments.map((d) => (
                <span
                  key={d}
                  className="flex items-center gap-1.5 bg-white border border-[#d8e3ef] text-sm text-[#1a2533] px-3 py-1 rounded-full"
                >
                  {d}
                  <button
                    onClick={() => removeDept(d)}
                    className="text-[#6b7a8f] hover:text-red-500 text-xs"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <p className="text-sm text-[#6b7a8f]">
              Provide details for the designated network administrator at your
              facility — they will receive login credentials and all network
              communications.
            </p>
            <div>
              <label className="text-sm font-medium text-[#1a2533] block mb-1">
                Administrator Full Name
              </label>
              <input
                type="text"
                value={form.adminName}
                onChange={(e) => setForm((f) => ({ ...f, adminName: e.target.value }))}
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2d7dd2]"
                placeholder="Dr. Jane Wanjiku"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-[#1a2533] block mb-1">
                Official Email Address
              </label>
              <input
                type="email"
                value={form.adminEmail}
                onChange={(e) => setForm((f) => ({ ...f, adminEmail: e.target.value }))}
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2d7dd2]"
                placeholder="admin@yourhospital.org"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-[#1a2533] block mb-1">
                Contact Phone Number
              </label>
              <input
                type="tel"
                value={form.adminPhone}
                onChange={(e) => setForm((f) => ({ ...f, adminPhone: e.target.value }))}
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2d7dd2]"
                placeholder="+254 7XX XXX XXX"
              />
            </div>
            <div>
  <label className="text-sm font-medium text-[#1a2533] block mb-1">
    Create a Password
  </label>
  <input
    type="password"
    value={form.tempPassword}
    onChange={(e) => setForm((f) => ({ ...f, tempPassword: e.target.value }))}
    className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2d7dd2]"
    placeholder="At least 6 characters"
    />
  </div>
          </>
        )}

        {step === 4 && (
  <>
    <div>
      <p className="text-sm text-[#6b7a8f] mb-6">
        Choose a subscription plan for your hospital. Your plan gives your
        facility access to the network, resource matching,
        capacity listings, and booking tools.
      </p>

      {/* Billing Toggle */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex bg-[#f4f7fb] rounded-lg p-1 border border-[#d8e3ef]">
          <button
            type="button"
            onClick={() =>
              setForm((f) => ({ ...f, billingCycle: "monthly" }))
            }
            className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${
              form.billingCycle === "monthly"
                ? "bg-white text-[#1a3a5c] shadow-sm"
                : "text-[#6b7a8f]"
            }`}
          >
            Monthly
          </button>

          <button
            type="button"
            onClick={() =>
              setForm((f) => ({ ...f, billingCycle: "annual" }))
            }
            className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${
              form.billingCycle === "annual"
                ? "bg-white text-[#1a3a5c] shadow-sm"
                : "text-[#6b7a8f]"
            }`}
          >
            Annual
          </button>
        </div>
      </div>

      {/* Plan Card */}
      <div className="border-2 border-[#2d7dd2] bg-[#f8fbff] rounded-xl p-6 relative">
        {form.billingCycle === "annual" && (
          <div className="absolute top-4 right-4 bg-[#e8f1fb] text-[#2d7dd2] text-xs font-semibold px-2.5 py-1 rounded-full">
            BEST VALUE
          </div>
        )}

        <div className="mb-4">

          <h3 className="font-display text-2xl font-bold text-[#1a3a5c]">
            Hospital Network Plan
          </h3>

          <p className="text-sm text-[#6b7a8f] mt-1">
            Everything your hospital needs to share and access unused
            healthcare capacity.
          </p>
        </div>

        {/* Price */}
        <div className="mb-6">
          <span className="text-4xl font-bold text-[#1a3a5c]">
            {form.billingCycle === "monthly" ? "$299" : "$2,990"}
          </span>

          <span className="text-sm text-[#6b7a8f] ml-1">
            {form.billingCycle === "monthly" ? "/ month" : "/ year"}
          </span>

          {form.billingCycle === "annual" && (
            <p className="text-xs text-[#2d7dd2] font-medium mt-1">
              Save $598 compared to monthly billing
            </p>
          )}
        </div>

        {/* Features */}
        <div className="space-y-3">
          {[
            "Access the Capacit-E hospital network",
            "List available resources and capacity",
            "Browse capacity at other hospitals",
            "Smart resource matching",
            "Booking and allocation tools",
            "Hospital utilization dashboard",
            "Network coordination and support",
          ].map((feature) => (
            <div
              key={feature}
              className="flex items-center gap-2 text-sm text-[#4d6075]"
            >
              <span className="text-[#2d7dd2] font-bold">✓</span>
              {feature}
            </div>
          ))}
        </div>

        {/* Selected Plan */}
        <div className="mt-6 pt-5 border-t border-[#d8e3ef]">
          <div className="flex justify-between items-center text-sm">
            <span className="text-[#6b7a8f]">Billing</span>
            <span className="font-medium text-[#1a3a5c] capitalize">
              {form.billingCycle}
            </span>
          </div>

          <div className="flex justify-between items-center mt-2">
            <span className="text-[#6b7a8f]">Subscription</span>
            <span className="font-medium text-[#1a3a5c]">
              Hospital Network Plan
            </span>
          </div>
        </div>
      </div>

      <p className="text-xs text-[#8a98a8] mt-4 text-center">
        Your subscription will begin after your application is approved.
      </p>
    </div>
  </>
)}

        

              {registerError && (
  <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 text-xs text-red-700 mb-3">
    {registerError}
  </div>
)}

      </div>
  

      <div className="flex justify-between mt-5">
        <button
          onClick={() => (step > 1 ? setStep(step - 1) : setScreen("home"))}
          className="text-sm text-[#6b7a8f] hover:text-[#1a3a5c] border border-[#d8e3ef] px-4 py-2 rounded-lg transition-colors"
        >
          {step > 1 ? "← Back" : "Cancel"}
        </button>
        <button
        onClick={() => (step < 4 ? setStep(step + 1) : handleFinalSubmit())}
        className="bg-[#1a3a5c] text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-[#234872] transition-colors"
         >
                  {step < 4 ? "Continue →" : "Submit Application"}
         </button>

      </div>
    </div>
  );
}

// ─── Login ────────────────────────────────────────────────────────────────────

function LoginPage({
  setScreen,
  onLogin,
}: {
  setScreen: (s: Screen) => void;
  onLogin: (name: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError("Invalid email address or password. Please try again.");
      return;
    }

    const { data: hospital } = await supabase
      .from("hospitals")
      .select("name")
      .eq("user_id", authData.user.id)
      .single();

    onLogin(hospital?.name ?? "Your Hospital");
  };
  


  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 ">
             <img
    src={photo}
    />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1a3a5c]">
            Welcome back
          </h1>
          <p className="text-sm text-[#6b7a8f] mt-1">
            Sign in to your facility's Share Shifa portal
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#d8e3ef] p-7 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[#1a2533] block mb-1.5">
                Facility Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2d7dd2] focus:ring-1 focus:ring-[#2d7dd2]"
                placeholder="admin@yourhospital.org"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[#1a2533]">
                  Password
                </label>
                <button
                  type="button"
                  className="text-xs text-[#2d7dd2] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#2d7dd2] focus:ring-1 focus:ring-[#2d7dd2] pr-10"
                  placeholder="••••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7a8f] text-xs"
                >
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-[#1a3a5c]"
              />
              <span className="text-sm text-[#6b7a8f]">
                Keep me signed in on this device
              </span>
            </label>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#1a3a5c] text-white py-2.5 rounded-lg font-medium text-sm hover:bg-[#234872] transition-colors"
            >
              Sign In
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-[#f4f7fb] text-center">
            <span className="text-sm text-[#6b7a8f]">
              New to the network?{" "}
            </span>
            <button
              onClick={() => setScreen("register")}
              className="text-sm text-[#2d7dd2] font-medium hover:underline"
            >
              Register your hospital
            </button>
          </div>
        </div>

        
      </div>
    </div>
  );
}

// ─── Daily Availability Check-in ──────────────────────────────────────────────

function DailyCheckinModal({
  hospitalName,
  onComplete,
  onSkip,
}: {
  hospitalName: string;
  onComplete: () => void;
  onSkip: () => void;
}) {
  const [items, setItems] = useState(
    INVENTORY.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      available: item.available,
      quantity: item.quantity,
      unit: item.unit,
      note: "",
    }))
  );
  const [step, setStep] = useState<"checkin" | "done">("checkin");

  const toggle = (id: string) =>
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, available: !i.available } : i))
    );

  const updateNote = (id: string, note: string) =>
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, note } : i))
    );

  if (step === "done") {
    return (
      <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-8 text-center">
          <div className="text-4xl mb-3">✅</div>
          <h2 className="font-display text-xl font-bold text-[#1a3a5c] mb-2">
            Daily Check-in Complete
          </h2>
          <p className="text-sm text-[#6b7a8f] mb-5">
            Your availability status has been updated across the network. Partner hospitals can now see today's accurate inventory.
          </p>
          <button
            onClick={onComplete}
            className="w-full bg-[#1a3a5c] text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#234872] transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-[#d8e3ef] sticky top-0 bg-white rounded-t-2xl z-10">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-amber-50 text-amber-700 text-xs font-medium px-2 py-0.5 rounded-full">
                  Daily Action Required
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#1a3a5c]">
                Today's Availability Check-in
              </h2>
              <p className="text-sm text-[#6b7a8f] mt-0.5">
                {hospitalName} · {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>
          </div>
          <p className="text-xs text-[#6b7a8f] mt-3 bg-[#f4f7fb] rounded-lg p-3">
            As a Share Shifa partner, your facility must confirm resource availability each day before 09:00. Toggle any resources that are <strong>no longer available today</strong> and add a brief reason if needed. This keeps the network accurate for critical patient care decisions.
          </p>
        </div>

        <div className="p-6 space-y-3">
          {(["devices", "linen", "lab"] as const).map((cat) => {
            const catItems = items.filter((i) => i.category === cat);
            if (catItems.length === 0) return null;
            return (
              <div key={cat}>
                <div className="text-xs font-semibold text-[#6b7a8f] uppercase tracking-wider mb-2">
                  {categoryIcon[cat]} {categoryLabel[cat]}
                </div>
                <div className="space-y-2">
                  {catItems.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-lg border p-3 transition-colors ${item.available ? "border-[#d8e3ef] bg-white" : "border-amber-200 bg-amber-50"}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-[#1a2533] font-medium leading-snug">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#6b7a8f] mt-0.5">
                            {item.quantity} {item.unit}
                          </div>
                        </div>
                        <button
                          onClick={() => toggle(item.id)}
                          className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            item.available
                              ? "border-[#1a7c6e] text-[#1a7c6e] bg-[#e6f4f1]"
                              : "border-amber-400 text-amber-700 bg-amber-50"
                          }`}
                        >
                          {item.available ? "● Available" : "○ Unavailable"}
                        </button>
                      </div>
                      {!item.available && (
                        <input
                          type="text"
                          placeholder="Reason (e.g. In use, Under maintenance…)"
                          value={item.note}
                          onChange={(e) => updateNote(item.id, e.target.value)}
                          className="mt-2 w-full border border-amber-200 rounded px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:border-amber-400"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-6 border-t border-[#d8e3ef] flex gap-3 sticky bottom-0 bg-white rounded-b-2xl">
          <button
            onClick={() => setStep("done")}
            className="flex-1 bg-[#1a3a5c] text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#234872] transition-colors"
          >
            Confirm & Submit Check-in
          </button>
          <button
            onClick={onSkip}
            className="text-sm text-[#6b7a8f] border border-[#d8e3ef] px-4 rounded-lg hover:bg-[#f4f7fb] transition-colors"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function DashboardPage({
  setScreen,
  checkinDone,
  onCheckin,
}: {
  setScreen: (s: Screen) => void;
  checkinDone: boolean;
  onCheckin: () => void;
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {!checkinDone && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="font-medium text-amber-900 text-sm">Daily availability check-in pending</div>
            <div className="text-xs text-amber-700 mt-0.5">
              Partner hospitals are relying on your inventory being up to date. Please confirm today's resource availability.
            </div>
          </div>
          <button
            onClick={onCheckin}
            className="bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors whitespace-nowrap"
          >
            Do Check-in Now
          </button>
        </div>
      )}
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-[#1a3a5c]">
          St. Raphael Medical Centre
        </h1>
        <p className="text-sm text-[#6b7a8f]">
          Network Dashboard · 22 August 2026
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Resources Listed", value: "42", sub: "across 4 categories" },
          { label: "Active Allocations", value: "3", sub: "2 outbound · 1 inbound" },
          { label: "Pending Requests", value: "2", sub: "awaiting your action" },
          { label: "Patients Expedited", value: "18", sub: "this month" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-[#d8e3ef] p-4">
            <div className="font-display text-2xl font-bold text-[#1a3a5c]">{s.value}</div>
            <div className="text-sm font-medium text-[#1a2533] mt-0.5">{s.label}</div>
            <div className="text-xs text-[#6b7a8f] mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick actions — both lending and borrowing */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="font-display font-semibold text-[#1a3a5c] mb-3 flex items-center gap-2">
              <span className="text-xs bg-[#e8f1fb] text-[#2d7dd2] px-2 py-0.5 rounded font-sans">LENDING</span>
              Resources You Share
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                {
                  icon: "➕",
                  title: "Post a Resource",
                  desc: "Add medical devices, beds, or lab capacity, to your available inventory",
                  action: () => setScreen("inventory"),
                  cta: "Manage Inventory",
                },
                {
                  icon: "📥",
                  title: "Incoming Requisitions",
                  desc: "Review and respond to resource requests from partner facilities",
                  action: () => setScreen("requests"),
                  cta: "View Requests",
                  badge: "2 pending",
                },
              ].map((item, i) => (
                <div key={i} className="bg-white rounded-xl border border-[#d8e3ef] p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-2xl">{item.icon}</span>
                    {"badge" in item && item.badge && (
                      <Badge label={item.badge} className="bg-red-50 text-red-700" />
                    )}
                  </div>
                  <div className="font-display font-semibold text-[#1a3a5c] text-sm mb-1">{item.title}</div>
                  <p className="text-xs text-[#6b7a8f] leading-relaxed mb-3">{item.desc}</p>
                  <button onClick={item.action} className="text-xs text-[#2d7dd2] font-medium hover:underline">
                    {item.cta} →
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display font-semibold text-[#1a3a5c] mb-3 flex items-center gap-2">
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-sans">BORROWING</span>
              Resources You Need
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                {
                  icon: "🔍",
                  title: "Browse Available Resources",
                  desc: "Search clinical assets from partner hospitals by proximity and category",
                  action: () => setScreen("marketplace"),
                  cta: "Browse Now",
                },
                {
                  icon: "📦",
                  title: "Active Allocations",
                  desc: "Track all ongoing resource exchanges — both outbound and inbound",
                  action: () => setScreen("allocations"),
                  cta: "View Allocations",
                },
              ].map((item, i) => (
                <div key={i} className="bg-white rounded-xl border border-[#d8e3ef] p-5 hover:shadow-md transition-shadow">
                  <span className="text-2xl block mb-2">{item.icon}</span>
                  <div className="font-display font-semibold text-[#1a3a5c] text-sm mb-1">{item.title}</div>
                  <p className="text-xs text-[#6b7a8f] leading-relaxed mb-3">{item.desc}</p>
                  <button onClick={item.action} className="text-xs text-[#2d7dd2] font-medium hover:underline">
                    {item.cta} →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Activity feed */}
        <div>
          <h2 className="font-display font-semibold text-[#1a3a5c] mb-4">
            Recent Activity
          </h2>
          <div className="bg-white rounded-xl border border-[#d8e3ef] divide-y divide-[#f4f7fb]">
            {[
              { dot: "bg-[#1a7c6e]", msg: "Unity General Hospital requested 1× Mechanical Ventilator", time: "09:14", sub: "Awaiting your confirmation" },
              { dot: "bg-[#2d7dd2]", msg: "Lakeview Medical Institute confirmed blood culture transfer", time: "08:30", sub: "Lab technologist deploying today" },
              { dot: "bg-amber-500", msg: "Palm Court Clinic requested 30× CBC panels", time: "Yesterday", sub: "Condition assessment required" },
              { dot: "bg-[#1a7c6e]", msg: "Crescent Specialist Hospital accepted your bed requisition", time: "Yesterday", sub: "2× beds confirmed · In Transit" },
              { dot: "bg-[#6b7a8f]", msg: "Infusion pump allocation to UGH marked Active", time: "3 days ago", sub: "Expected return: 29 Aug" },
            ].map((item, i) => (
              <div key={i} className="px-4 py-3 flex gap-3">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${item.dot}`} />
                <div>
                  <p className="text-xs text-[#1a2533] leading-snug">{item.msg}</p>
                  <p className="text-xs text-[#6b7a8f] mt-0.5">{item.sub}</p>
                  <p className="text-[10px] text-[#94a3b8] mt-0.5">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Inventory Management ─────────────────────────────────────────────────────

function InventoryPage() {
  const [items, setItems] = useState<ResourceItem[]>(INVENTORY);
  const [showAdd, setShowAdd] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [formError, setFormError] = useState("");
  const [newItem, setNewItem] = useState({
  category: "devices" as ResourceItem["category"],
  name: "",
  quantity: 1,
  unit: "units",
  condition: "Serviceable" as ResourceItem["condition"],
  certified: false,
  available: true,
  price: "",          // string, not number
});

  useEffect(() => {
    const loadResources = async () => {
      const { data, error } = await supabase
        .from("resources")
        .select("id, category, name, quantity, unit, condition, certified, available, last_inspected, price")
        .order("created_at", { ascending: false });

      if (error) {
        setFormError(`Resources could not be loaded: ${error.message}`);
        return;
      }

      if (data && data.length > 0) {
        setItems(data.map((resource) => ({
          id: resource.id,
          category: resource.category as ResourceItem["category"],
          name: resource.name,
          quantity: resource.quantity,
          unit: resource.unit,
          condition: resource.condition as ResourceItem["condition"],
          certified: resource.certified,
          available: resource.available,
          lastInspected: resource.last_inspected,
          price: resource.price ?? undefined,
        })));
      }
    };

    loadResources();
  }, []);

  const toggleAvailability = (id: string) =>
    setItems((items) => {
      const item = items.find((resource) => resource.id === id);
      if (!item) return items;

      const available = !item.available;
      supabase.from("resources").update({ available }).eq("id", id).then();

      return items.map((resource) =>
        resource.id === id ? { ...resource, available } : resource
      );
    });

  const filtered =
    activeCategory === "all"
      ? items
      : items.filter((i) => i.category === activeCategory);

  const conditionColor: Record<string, string> = {
    Serviceable: "bg-[#e6f4f1] text-[#1a7c6e]",
    Fair: "bg-amber-50 text-amber-700",
    "Requires Inspection": "bg-red-50 text-red-700",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
        <SectionHeading
          title="Clinical Resource Inventory"
          sub="Manage and certify resources available for inter-hospital allocation"
        />
        <button
          onClick={() => {
            setFormError("");
            setShowAdd(true);
          }}
          className="bg-[#1a3a5c] text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-[#234872] transition-colors whitespace-nowrap self-start"
        >
          + Post Resource
        </button>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {[
          ["all", "All Resources"],
          ["devices", "TAKE-HOME Diagnostics"],
          ["linen", "Patient beds"],
          ["lab", "Lab services & imaging"],
        ].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setActiveCategory(val)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              activeCategory === val
                ? "bg-[#1a3a5c] text-white"
                : "bg-white border border-[#d8e3ef] text-[#6b7a8f] hover:border-[#2d7dd2]"
            }`}
          >
            {val !== "all" && categoryIcon[val]} {label}
          </button>
        ))}
      </div>

      {/* Add resource form */}
      {showAdd && (
        <div className="bg-white rounded-xl border border-[#2d7dd2] p-5 mb-5">
          <h3 className="font-display font-semibold text-[#1a3a5c] mb-4">
            Post New Resource
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-[#1a2533] block mb-1">
                Category
              </label>
              <select
                value={newItem.category}
                onChange={(e) =>
                  setNewItem((n) => ({
                    ...n,
                    category: e.target.value as ResourceItem["category"],
                  }))
                }
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#2d7dd2]"
              >
                <option value="devices">Medical Devices & Surgical Instruments</option>
                <option value="linen">Patient Linen & Accommodation Units</option>
                <option value="lab">Diagnostics & Laboratory Services</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-[#1a2533] block mb-1">
                Resource Name / Description
              </label>
              <input
                type="text"
                value={newItem.name}
                onChange={(e) => setNewItem((n) => ({ ...n, name: e.target.value }))}
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#2d7dd2]"
                placeholder="e.g. Portable ECG Monitor"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#1a2533] block mb-1">
                Quantity
              </label>
              <input
                type="number"
                min={1}
                value={newItem.quantity}
                onChange={(e) =>
                  setNewItem((n) => ({ ...n, quantity: Number(e.target.value) }))
                }
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#2d7dd2]"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#1a2533] block mb-1">
                Unit
              </label>
              <input
                type="text"
                value={newItem.unit}
                onChange={(e) => setNewItem((n) => ({ ...n, unit: e.target.value }))}
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#2d7dd2]"
                placeholder="units / sets / assays"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#1a2533] block mb-1">
                Price
              </label>
              <input
                type="text"
                value={newItem.price}
                onChange={(e) => setNewItem((n) => ({ ...n, price: e.target.value }))}
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#2d7dd2]"
                placeholder="e.g. 500 per unit"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#1a2533] block mb-1">
                Serviceability Status
              </label>
              <select
                value={newItem.condition}
                onChange={(e) =>
                  setNewItem((n) => ({
                    ...n,
                    condition: e.target.value as ResourceItem["condition"],
                  }))
                }
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#2d7dd2]"
              >
                <option>Serviceable</option>
                <option>Fair</option>
                <option>Requires Inspection</option>
              </select>
            </div>
            <div className="flex items-end gap-4">
              <label className="flex items-center gap-2 text-sm text-[#1a2533] cursor-pointer">
                <input
                  type="checkbox"
                  checked={newItem.certified}
                  onChange={(e) =>
                    setNewItem((n) => ({ ...n, certified: e.target.checked }))
                  }
                  className="accent-[#1a3a5c]"
                />
                Condition Certified
              </label>
              <label className="flex items-center gap-2 text-sm text-[#1a2533] cursor-pointer">
                <input
                  type="checkbox"
                  checked={newItem.available}
                  onChange={(e) =>
                    setNewItem((n) => ({ ...n, available: e.target.checked }))
                  }
                  className="accent-[#1a3a5c]"
                />
                Visible to Network
              </label>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={async () => {
                const name = newItem.name.trim();
                if (!name) {
                  setFormError("Please enter a resource name before posting.");
                  return;
                }

                const { data: savedResource, error } = await supabase
                  .from("resources")
                  .insert({
                    category: newItem.category,
                    name,
                    quantity: newItem.quantity,
                    unit: newItem.unit,
                    condition: newItem.condition,
                    certified: newItem.certified,
                    available: newItem.available,
                    price: newItem.price || null,
                  })
                  .select("id, category, name, quantity, unit, condition, certified, available, last_inspected, price")
                  .single();

                if (error || !savedResource) {
                  setFormError(`Resource could not be saved: ${error?.message ?? "Unknown error"}`);
                  return;
                }

                setItems((items) => [
                  {
                    id: savedResource.id,
                    category: savedResource.category as ResourceItem["category"],
                    name: savedResource.name,
                    quantity: savedResource.quantity,
                    unit: savedResource.unit,
                    condition: savedResource.condition as ResourceItem["condition"],
                    certified: savedResource.certified,
                    available: savedResource.available,
                    lastInspected: savedResource.last_inspected,
                    price: savedResource.price ?? undefined,
                  },
                  ...items,
                ]);
                setNewItem((item) => ({ ...item, name: "", price: "" }));
                setFormError("");
                setShowAdd(false);
              }}
              className="bg-[#1a3a5c] text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-[#234872] transition-colors"
            >
              Post to Network
            </button>
            <button
              onClick={() => setShowAdd(false)}
              className="text-sm text-[#6b7a8f] border border-[#d8e3ef] px-4 py-2 rounded-lg hover:bg-[#f4f7fb] transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Inventory list */}
      <div className="space-y-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl border border-[#d8e3ef] p-4 flex flex-col sm:flex-row sm:items-center gap-4"
          >
            <div className="text-2xl">{categoryIcon[item.category]}</div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm text-[#1a2533]">
                {item.name}
              </div>
              <div className="text-xs text-[#6b7a8f] mt-0.5">
                {item.quantity} {item.unit} · Last inspected:{" "}
                {item.lastInspected}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <Badge
                label={item.condition}
                className={conditionColor[item.condition]}
              />
              {item.certified && (
                <Badge
                  label="✓ Certified"
                  className="bg-[#e6f4f1] text-[#1a7c6e]"
                />
              )}
              <button
                onClick={() => toggleAvailability(item.id)}
                className={`text-xs px-3 py-1 rounded-full font-medium border transition-colors ${
                  item.available
                    ? "bg-[#f4f7fb] border-[#d8e3ef] text-[#1a7c6e]"
                    : "bg-[#f4f7fb] border-[#d8e3ef] text-[#6b7a8f]"
                }`}
              >
                {item.available ? "● Available" : "○ Unavailable"}
              </button>
              <button
    onClick={() => {
      const newPrice = prompt("Update your rate:", item.price ?? "");
      if (newPrice !== null) {
        setItems((items) =>
          items.map((i) => (i.id === item.id ? { ...i, price: newPrice } : i))
        );
      }
    }}
    className="text-xs px-3 py-1 rounded-full font-medium border border-[#d8e3ef] bg-[#f4f7fb] text-[#1a3a5c] hover:border-[#2d7dd2]"
  >
    {item.price
      ? `${item.price.trim().startsWith("$") ? "" : "$ "}${item.price}`
      : "Set rate"} ✎
  </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Marketplace ──────────────────────────────────────────────────────────────

export function MarketplacePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [maxDistance, setMaxDistance] = useState(20);
  const [certifiedOnly, setCertifiedOnly] = useState(false);
  const [staffIncluded, setStaffIncluded] = useState(false);
  const [sortBy, setSortBy] = useState("optimal");
  const [requested, setRequested] = useState<string[]>([]);

  // Category Toggle Handler
  const toggleCategory = (cat: string) => {
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  // 1. Text & Multi-attribute Filter Strategy
  let filtered = items.filter((i) => {
    if (
      searchQuery &&
      !i.hospital.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !i.resource.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    if (i.distance > maxDistance) return false;
    if (certifiedOnly && !i.certified) return false;
    if (staffIncluded && !i.staffAvailable) return false;
    if (selectedCats.length > 0 && !selectedCats.includes(i.category)) return false;
    return true;
  });

  // 2. Combinatorial Optimization Score Helper
  const calculateScore = (item: MarketItem) => {
    const parsedTime = parseInt(item.responseTime.replace(/[^0-9]/g, "")) || 5;
    // Normalize weights (Distance 40%, Response 30%, Quantity 15%, Certifications 15%)
    const distScore = Math.max(0, 100 - item.distance * 2);
    const timeScore = Math.max(0, 100 - parsedTime * 15);
    const certScore = (item.certified ? 50 : 0) + (item.staffAvailable ? 50 : 0);
    const qtyScore = Math.min(100, item.quantity * 2);

    return distScore * 0.40 + timeScore * 0.30 + certScore * 0.15 + qtyScore * 0.15;
  };

  // 3. Multi-objective Sorting
  filtered = [...filtered].sort((a, b) => {
    if (sortBy === "optimal") return calculateScore(b) - calculateScore(a);
    if (sortBy === "distance") return a.distance - b.distance;
    if (sortBy === "response") return a.responseTime.localeCompare(b.responseTime);
    return 0;
  });

  const categories = ["Respiratory", "Inpatient", "Renal", "Imaging"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <SectionHeading
        title="Browse Available Resources"
        sub="Search and requisition clinical assets from partner hospitals near you"
      />

      {/* Search Input Bar */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="🔍 Search hospital name or resource (e.g., Lakeview, PCR, Bed)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-[#d8e3ef] rounded-xl px-4 py-3 text-sm text-[#1a2533] focus:outline-none focus:border-[#2d7dd2] shadow-sm"
        />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Controls */}
        <aside className="lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-xl border border-[#d8e3ef] p-5 space-y-5">
            {/* Sorting Option */}
            <div>
              <div className="text-xs font-semibold text-[#6b7a8f] uppercase tracking-wider mb-2">
                Sort & Optimize By
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#2d7dd2]"
              >
                <option value="optimal">⚡ Best Match (Combinatorial Score)</option>
                <option value="distance">Nearest First</option>
                <option value="response">Fastest Response</option>
              </select>
            </div>

            {/* Distance Slider */}
            <div className="pt-3 border-t border-[#d8e3ef]">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-[#6b7a8f] uppercase tracking-wider">
                  Max Distance
                </span>
                <span className="text-xs font-medium text-[#1a2533]">
                  {maxDistance} km
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                className="w-full accent-[#2d7dd2]"
              />
            </div>

            {/* Category Filters */}
            <div className="pt-3 border-t border-[#d8e3ef] space-y-2">
              <div className="text-xs font-semibold text-[#6b7a8f] uppercase tracking-wider mb-2">
                Categories
              </div>
              {categories.map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-2 text-sm text-[#1a2533] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedCats.includes(cat)}
                    onChange={() => toggleCategory(cat)}
                    className="rounded border-[#d8e3ef] text-[#2d7dd2]"
                  />
                  {cat}
                </label>
              ))}
            </div>

            {/* Requirement Checkboxes */}
            <div className="space-y-3 pt-3 border-t border-[#d8e3ef]">
              <div className="text-xs font-semibold text-[#6b7a8f] uppercase tracking-wider">
                Requirements
              </div>
              <label className="flex items-center gap-2 text-sm text-[#1a2533] cursor-pointer">
                <input
                  type="checkbox"
                  checked={certifiedOnly}
                  onChange={(e) => setCertifiedOnly(e.target.checked)}
                  className="rounded border-[#d8e3ef] text-[#2d7dd2]"
                />
                Certified Equipment Only
              </label>
              <label className="flex items-center gap-2 text-sm text-[#1a2533] cursor-pointer">
                <input
                  type="checkbox"
                  checked={staffIncluded}
                  onChange={(e) => setStaffIncluded(e.target.checked)}
                  className="rounded border-[#d8e3ef] text-[#2d7dd2]"
                />
                Staff Available
              </label>
            </div>
          </div>
        </aside>

        {/* Results Main Section */}
        <main className="flex-1">
          {filtered.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-[#d8e3ef] text-center text-[#6b7a8f]">
              No resources found matching your active filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-5 rounded-xl border border-[#d8e3ef] shadow-sm flex flex-col justify-between hover:border-[#2d7dd2] transition-colors"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-semibold text-[#1a2533] text-lg">
                        {item.resource}
                      </h3>
                      {item.certified && (
                        <span className="bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded border border-emerald-200 flex-shrink-0">
                          Certified
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#6b7a8f]">{item.hospital}</p>

                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-[#6b7a8f]">
                      <div>
                        📍 Distance:{" "}
                        <span className="font-medium text-[#1a2533]">
                          {item.distance} km
                        </span>
                      </div>
                      <div>
                        ⏱ Response:{" "}
                        <span className="font-medium text-[#1a2533]">
                          {item.responseTime}
                        </span>
                      </div>
                      <div>
                        📦 Available:{" "}
                        <span className="font-medium text-[#1a2533]">
                          {item.quantity} units
                        </span>
                      </div>
                      <div>
                        👨‍⚕️ Staffing:{" "}
                        <span className="font-medium text-[#1a2533]">
                          {item.staffAvailable ? "Yes" : "No"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      setRequested((prev) =>
                        prev.includes(item.id)
                          ? prev.filter((id) => id !== item.id)
                          : [...prev, item.id]
                      )
                    }
                    className={`mt-5 w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-colors ${
                      requested.includes(item.id)
                        ? "bg-slate-100 text-slate-600 border border-slate-200"
                        : "bg-[#2d7dd2] text-white hover:bg-[#1a5bb8]"
                    }`}
                  >
                    {requested.includes(item.id)
                      ? "✓ Requisitioned"
                      : "Requisition Asset"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}



// ─── Incoming Requests ────────────────────────────────────────────────────────

export function RequestsPage() {
  const [requests, setRequests] = useState<IncomingRequest[]>(INCOMING_REQUESTS);
  const [certifyingId, setCertifyingId] = useState<string | null>(null);
  const [cert, setCert] = useState({
    deviceCondition: "",
    lastCalibration: "",
    biomedSigned: false,
    labBslLevel: "",
    coldChainVerified: false,
    specimenViability: "",
    chainOfCustody: false,
    staffDispatch: false,
    notes: "",
  });

  const certifyingRequest = requests.find((r) => r.id === certifyingId);

  const handleDecision = (id: string, decision: "Accepted" | "Declined") => {
    if (decision === "Accepted") {
      const reqToCert = requests.find((r) => r.id === id);
      setCertifyingId(id);
      // Initialize staffDispatch based on staffRequired from the request
      setCert((prev) => ({
        ...prev,
        staffDispatch: reqToCert ? reqToCert.staffRequired : false,
      }));
      setRequests((r) =>
        r.map((req) => (req.id === id ? { ...req, status: "Certifying" } : req))
      );
    } else {
      setRequests((r) =>
        r.map((req) => (req.id === id ? { ...req, status: "Declined" } : req))
      );
    }
  };

  const submitCertification = () => {
    setRequests((r) =>
      r.map((req) =>
        req.id === certifyingId ? { ...req, status: "Accepted" } : req
      )
    );
    setCertifyingId(null);
  };

  // Helper to identify Lab/Specimen/Sample items (Dispatchable)
  const isLabRequest =
    certifyingRequest?.resource.toLowerCase().includes("blood") ||
    certifyingRequest?.resource.toLowerCase().includes("cbc") ||
    certifyingRequest?.resource.toLowerCase().includes("panel") ||
    certifyingRequest?.resource.toLowerCase().includes("assay") ||
    certifyingRequest?.resource.toLowerCase().includes("sample") ||
    certifyingRequest?.resource.toLowerCase().includes("specimen");

  // Helper to identify Take-Home / Portable items (Dispatchable)
  const isTakeHomeDevice =
    certifyingRequest?.resource.toLowerCase().includes("take home") ||
    certifyingRequest?.resource.toLowerCase().includes("take-home") ||
    certifyingRequest?.resource.toLowerCase().includes("portable monitor") ||
    certifyingRequest?.resource.toLowerCase().includes("pulse oximeter") ||
    certifyingRequest?.resource.toLowerCase().includes("kit");

  // True if physical item can leave facility; False if patient must come on-site
  const isDispatchableItem = isLabRequest || isTakeHomeDevice;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <SectionHeading
        title="Incoming Resource Requisitions"
        sub="Review and respond to resource requests from partner hospitals. Accepted requests require a pre-dispatch or on-site capability assessment."
      />

      {certifyingId && certifyingRequest && (
        <div className="bg-white rounded-xl border border-[#2d7dd2] p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-display font-semibold text-[#1a3a5c] text-lg">
              {isDispatchableItem
                ? "Pre-Dispatch Condition Assessment"
                : "On-Site Service & Admission Assessment"}
            </h3>
            <span
              className={`text-xs font-medium px-2.5 py-1 rounded ${
                isDispatchableItem
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : "bg-purple-50 text-purple-700 border border-purple-200"
              }`}
            >
              {isDispatchableItem ? "Dispatchable Asset" : "Stationary On-Site Asset"}
            </span>
          </div>

          <p className="text-sm text-[#6b7a8f] mb-5">
            {isDispatchableItem
              ? `Complete serviceability and packaging verification before confirming off-site dispatch of ${certifyingRequest.resource} to ${certifyingRequest.requestingHospital}.`
              : `Verify unit capacity and operator availability for ${certifyingRequest.resource}. Equipment remains on-site; incoming patient transfer required from ${certifyingRequest.requestingHospital}.`}
          </p>

          {/* PATH 1: Lab Diagnostic / Blood / Specimen Samples (Dispatchable) */}
          {isLabRequest && (
            <div className="space-y-4">
              <div className="bg-[#f4f7fb] rounded-lg p-3 text-xs text-[#6b7a8f] border-l-4 border-[#2d7dd2]">
                <strong className="text-[#1a3a5c]">BRIO Protocol Notice:</strong>{" "}
                Laboratory samples and blood products are cleared for transport under 
                Biorepository Integrity & Operational (BRIO) cold-chain and packaging standards.
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#1a2533] block mb-1">
                    BSL Containment Level
                  </label>
                  <select
                    value={cert.labBslLevel}
                    onChange={(e) =>
                      setCert((c) => ({ ...c, labBslLevel: e.target.value }))
                    }
                    className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#2d7dd2]"
                  >
                    <option value="">Select BSL level…</option>
                    <option>BSL-1 — Basic laboratory</option>
                    <option>BSL-2 — Moderate hazard</option>
                    <option>BSL-3 — Serious/lethal agents</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#1a2533] block mb-1">
                    Specimen Viability Confirmation
                  </label>
                  <select
                    value={cert.specimenViability}
                    onChange={(e) =>
                      setCert((c) => ({
                        ...c,
                        specimenViability: e.target.value,
                      }))
                    }
                    className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#2d7dd2]"
                  >
                    <option value="">Select viability status…</option>
                    <option>Confirmed viable — within stability window</option>
                    <option>
                      Marginal — process within 2 hours of receipt
                    </option>
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap gap-5">
                <label className="flex items-center gap-2 text-sm text-[#1a2533] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cert.coldChainVerified}
                    onChange={(e) =>
                      setCert((c) => ({
                        ...c,
                        coldChainVerified: e.target.checked,
                      }))
                    }
                    className="accent-[#1a3a5c]"
                  />
                  Cold chain integrity verified (2–8°C maintained)
                </label>
                <label className="flex items-center gap-2 text-sm text-[#1a2533] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cert.chainOfCustody}
                    onChange={(e) =>
                      setCert((c) => ({
                        ...c,
                        chainOfCustody: e.target.checked,
                      }))
                    }
                    className="accent-[#1a3a5c]"
                  />
                  Chain of custody documentation complete
                </label>
              </div>
            </div>
          )}

          {/* PATH 2: Take-Home Portable Medical Devices (Dispatchable) */}
          {isTakeHomeDevice && !isLabRequest && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#1a2533] block mb-1">
                    Equipment Serviceability Status
                  </label>
                  <select
                    value={cert.deviceCondition}
                    onChange={(e) =>
                      setCert((c) => ({
                        ...c,
                        deviceCondition: e.target.value,
                      }))
                    }
                    className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#2d7dd2]"
                  >
                    <option value="">Select status…</option>
                    <option>Fully serviceable — no defects noted</option>
                    <option>Serviceable with minor cosmetic wear</option>
                    <option>Requires review before dispatch</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#1a2533] block mb-1">
                    Last Calibration / Maintenance Date
                  </label>
                  <input
                    type="date"
                    value={cert.lastCalibration}
                    onChange={(e) =>
                      setCert((c) => ({
                        ...c,
                        lastCalibration: e.target.value,
                      }))
                    }
                    className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#2d7dd2]"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-[#1a2533] cursor-pointer">
                <input
                  type="checkbox"
                  checked={cert.biomedSigned}
                  onChange={(e) =>
                    setCert((c) => ({
                      ...c,
                      biomedSigned: e.target.checked,
                    }))
                  }
                  className="accent-[#1a3a5c]"
                />
                Biomedical engineer dispatch clearance obtained
              </label>
            </div>
          )}

          {/* PATH 3: Stationary Heavy Machinery, Ventilators & ICU Beds (On-Site Service Only) */}
          {!isDispatchableItem && (
            <div className="space-y-4">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-xs text-purple-900">
                <strong>Facility Policy Restriction:</strong> Major medical equipment and hospital beds remain on site. Confirming allocation reserves on-site capacity to treat or admit incoming patients from <strong>{certifyingRequest.requestingHospital}</strong>.
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#1a2533] block mb-1">
                    Equipment & Unit Serviceability
                  </label>
                  <select
                    value={cert.deviceCondition}
                    onChange={(e) =>
                      setCert((c) => ({
                        ...c,
                        deviceCondition: e.target.value,
                      }))
                    }
                    className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#2d7dd2]"
                  >
                    <option value="">Select readiness status…</option>
                    <option>Fully operational & bed/unit prepped</option>
                    <option>Operational — awaiting bed clearance</option>
                    <option>In maintenance — unavailable for admission</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#1a2533] block mb-1">
                    Last Preventive Maintenance Date
                  </label>
                  <input
                    type="date"
                    value={cert.lastCalibration}
                    onChange={(e) =>
                      setCert((c) => ({
                        ...c,
                        lastCalibration: e.target.value,
                      }))
                    }
                    className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#2d7dd2]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <label className="flex items-center gap-2 text-sm text-[#1a2533] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cert.biomedSigned}
                    onChange={(e) =>
                      setCert((c) => ({
                        ...c,
                        biomedSigned: e.target.checked,
                      }))
                    }
                    className="accent-[#1a3a5c]"
                  />
                  Biomedical engineer on-site sign-off obtained
                </label>

                <label className="flex items-center gap-2 text-sm text-[#1a2533] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cert.staffDispatch}
                    onChange={(e) =>
                      setCert((c) => ({
                        ...c,
                        staffDispatch: e.target.checked,
                      }))
                    }
                    className="accent-[#1a3a5c]"
                  />
                  Operator / clinical staff will be available to provide service
                </label>
              </div>

              {cert.staffDispatch && (
                <div className="bg-purple-100 border border-purple-300 rounded-lg p-3 text-xs text-purple-900">
                  <strong>On-Site Service Capability Confirmed.</strong> Your facility’s clinical staff 
                  and equipment will remain on-site to admit or treat the incoming patient from{" "}
                  {certifyingRequest.requestingHospital}. Please ensure your clinical lead verifies 
                  unit/bed availability for this service before confirming.
                </div>
              )}
            </div>
          )}

          {/* Notes Input */}
          <div className="mt-4">
            <label className="text-xs font-medium text-[#1a2533] block mb-1">
              Additional Notes (optional)
            </label>
            <textarea
              value={cert.notes}
              onChange={(e) => setCert((c) => ({ ...c, notes: e.target.value }))}
              className="w-full border border-[#d8e3ef] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#2d7dd2] resize-none"
              rows={2}
              placeholder={
                isDispatchableItem
                  ? "Specify sample temperature, packaging, or courier handoff requirements…"
                  : "Specify patient transfer protocol, arrival timeframe, or clinical handover details…"
              }
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-5">
            <button
              onClick={submitCertification}
              className="bg-[#1a7c6e] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#14605b] transition-colors"
            >
              {isDispatchableItem
                ? "Confirm & Certify Allocation"
                : "Confirm On-Site Service & Admission"}
            </button>
            <button
              onClick={() => {
                setCertifyingId(null);
                setRequests((r) =>
                  r.map((req) =>
                    req.id === certifyingId
                      ? { ...req, status: "Pending" }
                      : req
                  )
                );
              }}
              className="text-sm text-[#6b7a8f] border border-[#d8e3ef] px-4 py-2.5 rounded-lg hover:bg-[#f4f7fb] transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Requests List */}
      <div className="space-y-4">
        {requests.map((req) => (
          <div
            key={req.id}
            className={`bg-white rounded-xl border p-5 ${
              req.status === "Declined"
                ? "border-[#d8e3ef] opacity-60"
                : req.status === "Accepted"
                  ? "border-[#1a7c6e]"
                  : req.status === "Certifying"
                    ? "border-[#2d7dd2]"
                    : "border-[#d8e3ef]"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap gap-2 mb-2">
                  <Badge
                    label={req.urgency}
                    className={urgencyColor[req.urgency]}
                  />
                  <Badge
                    label={req.status}
                    className={
                      req.status === "Accepted"
                        ? "bg-[#e6f4f1] text-[#1a7c6e]"
                        : req.status === "Declined"
                          ? "bg-red-50 text-red-700"
                          : req.status === "Certifying"
                            ? "bg-[#e8f1fb] text-[#2d7dd2]"
                            : "bg-amber-50 text-amber-700"
                    }
                  />
                  {req.staffRequired && (
                    <Badge
                      label="Operator Required"
                      className="bg-purple-50 text-purple-700 border border-purple-200"
                    />
                  )}
                </div>
                <div className="font-display font-semibold text-[#1a3a5c] text-base">
                  {req.resource}
                </div>
                <div className="text-sm text-[#6b7a8f] mt-0.5">
                  Requested by{" "}
                  <strong className="text-[#1a2533]">
                    {req.requestingHospital}
                  </strong>{" "}
                  · {req.quantity} unit{req.quantity > 1 ? "s" : ""}
                </div>
                <div className="text-xs text-[#6b7a8f] mt-1 italic">
                  Clinical context: {req.patientContext}
                </div>
                <div className="text-xs text-[#94a3b8] mt-1">
                  Submitted {req.requestedAt}
                </div>
              </div>
              {req.status === "Pending" && (
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleDecision(req.id, "Accepted")}
                    className="bg-[#1a3a5c] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#234872] transition-colors"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleDecision(req.id, "Declined")}
                    className="border border-[#d8e3ef] text-[#6b7a8f] px-4 py-2 rounded-lg text-sm hover:bg-[#f4f7fb] transition-colors"
                  >
                    Decline
                  </button>
                </div>
              )}
              {req.status === "Accepted" && (
                <Badge
                  label="✓ Allocation Confirmed"
                  className="bg-[#e6f4f1] text-[#1a7c6e] self-start"
                />
              )}
              {req.status === "Certifying" && (
                <Badge
                  label="⟳ Awaiting Assessment"
                  className="bg-[#e8f1fb] text-[#2d7dd2] self-start"
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Active Allocations ───────────────────────────────────────────────────────

function AllocationsPage() {
  const [allocations, setAllocations] =
    useState<ActiveAllocation[]>(ACTIVE_ALLOCATIONS);

  const markComplete = (id: string) =>
    setAllocations((a) =>
      a.map((x) => (x.id === id ? { ...x, status: "Completed" } : x))
    );

  const statusStep: Record<ActiveAllocation["status"], number> = {
    Confirmed: 1,
    "In Transit": 2,
    Active: 3,
    Completed: 4,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <SectionHeading
        title="Active Allocations"
        sub="Monitor all ongoing and completed inter-hospital resource exchanges involving your facility"
      />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          {
            label: "Outbound",
            count: allocations.filter((a) => a.direction === "outbound" && a.status !== "Completed").length,
            color: "bg-[#e8f1fb] text-[#2d7dd2]",
          },
          {
            label: "Inbound",
            count: allocations.filter((a) => a.direction === "inbound" && a.status !== "Completed").length,
            color: "bg-purple-50 text-purple-700",
          },
          {
            label: "Completed",
            count: allocations.filter((a) => a.status === "Completed").length,
            color: "bg-[#f4f7fb] text-[#6b7a8f]",
          },
        ].map((s) => (
          <div
            key={s.label}
            className={`rounded-xl p-4 ${s.color} text-center`}
          >
            <div className="font-display text-2xl font-bold">{s.count}</div>
            <div className="text-xs font-medium">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {allocations.map((al) => (
          <div
            key={al.id}
            className={`bg-white rounded-xl border p-5 ${al.status === "Completed" ? "border-[#d8e3ef] opacity-70" : "border-[#d8e3ef]"}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap gap-2 mb-2">
                  <Badge
                    label={al.direction === "outbound" ? "↑ Outbound" : "↓ Inbound"}
                    className={
                      al.direction === "outbound"
                        ? "bg-[#e8f1fb] text-[#2d7dd2]"
                        : "bg-purple-50 text-purple-700"
                    }
                  />
                  <Badge
                    label={al.status}
                    className={statusColor[al.status]}
                  />
                </div>
                <div className="font-display font-semibold text-[#1a3a5c]">
                  {al.resource}
                </div>
                <div className="text-sm text-[#6b7a8f] mt-0.5">
                  {al.direction === "outbound" ? "Lent to" : "Borrowed from"}{" "}
                  <strong className="text-[#1a2533]">{al.partnerHospital}</strong>
                </div>
                <div className="text-xs text-[#6b7a8f] mt-1">
                  Patient ref: {al.patientRef} · Since {al.startDate} ·{" "}
                  {al.quantity} unit{al.quantity > 1 ? "s" : ""}
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                {/* Progress stepper */}
                <div className="flex items-center gap-1">
                  {(
                    ["Confirmed", "In Transit", "Active", "Completed"] as ActiveAllocation["status"][]
                  ).map((step, i) => (
                    <div key={step} className="flex items-center gap-1">
                      <div
                        className={`w-2.5 h-2.5 rounded-full ${
                          statusStep[al.status] >= statusStep[step]
                            ? "bg-[#1a3a5c]"
                            : "bg-[#d8e3ef]"
                        }`}
                      />
                      {i < 3 && (
                        <div
                          className={`w-5 h-0.5 ${statusStep[al.status] > statusStep[step] ? "bg-[#1a3a5c]" : "bg-[#d8e3ef]"}`}
                        />
                      )}
                    </div>
                  ))}
                </div>
                {al.status !== "Completed" && (
                  <button
                    onClick={() => markComplete(al.id)}
                    className="text-xs text-[#6b7a8f] border border-[#d8e3ef] px-3 py-1.5 rounded-lg hover:bg-[#f4f7fb] transition-colors"
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────

const PORTAL_SCREENS: Screen[] = [
  "dashboard",
  "inventory",
  "marketplace",
  "requests",
  "allocations",
];

 export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [loggedIn, setLoggedIn] = useState(false);
  const [hospitalName, setHospitalName] = useState("");
  const [checkinDone, setCheckinDone] = useState(false);
  const [showCheckin, setShowCheckin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        supabase.from("hospitals").select("name").eq("user_id", session.user.id).single()
          .then(({ data }) => {
            setLoggedIn(true);
            setHospitalName(data?.name ?? "");
          });
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleSetScreen = (s: Screen) => {
    if (PORTAL_SCREENS.includes(s) && !loggedIn) {
      setScreen("login");
      return;
    }
    setScreen(s);
  };

  const handleLogin = (name: string) => {
    setLoggedIn(true);
    setHospitalName(name);
    // Show daily check-in if not yet done today
    if (!checkinDone) {
      setShowCheckin(true);
    }
    setScreen("dashboard");
  };

  const handleLogout = async () => {
  await supabase.auth.signOut();
  setLoggedIn(false);
  setHospitalName("");
  setCheckinDone(false);
  setScreen("home");
};

  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <TopNav
        screen={screen}
        setScreen={handleSetScreen}
        loggedIn={loggedIn}
        hospitalName={hospitalName}
        onLogout={handleLogout}
        onCheckin={loggedIn ? () => setShowCheckin(true) : undefined}
        checkinDone={checkinDone}
      />

      {showCheckin && (
        <DailyCheckinModal
          hospitalName={hospitalName}
          onComplete={() => {
            setCheckinDone(true);
            setShowCheckin(false);
          }}
          onSkip={() => setShowCheckin(false)}
        />
      )}

      <main>
        {screen === "home" && <HomePage setScreen={handleSetScreen} />}
        {screen === "partners" && <PartnersPage setScreen={handleSetScreen} />}
        {screen === "register" && <RegisterPage setScreen={handleSetScreen} />}
        {screen === "login" && (
          <LoginPage setScreen={handleSetScreen} onLogin={handleLogin} />
        )}
        {screen === "dashboard" && (
          <DashboardPage
            setScreen={handleSetScreen}
            checkinDone={checkinDone}
            onCheckin={() => setShowCheckin(true)}
          />
        )}
        {screen === "inventory" && <InventoryPage />}
        {screen === "marketplace" && <MarketplacePage />}
        {screen === "requests" && <RequestsPage />}
        {screen === "allocations" && <AllocationsPage />}
      </main>
    </div>
  );
}
