'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

const SURVEYS_INDEX_KEY = 'netsite_surveys_v1';
const surveyDataKey = (id: string) => `netsite_survey_${id}`;
const APPS_SCRIPT_URL =
  process.env.NEXT_PUBLIC_SURVEY_APPS_SCRIPT_URL || 'YOUR_GOOGLE_APPS_SCRIPT_URL';
const INDIGO = '#333399';

const STEP_TITLES = [
  'General Info',
  'Building Details',
  'Network Requirements',
  'Network Infrastructure',
  'Server Room / NOC',
  'Power & Solar',
  'Media',
  'Notes & Summary',
];

const STEP_SUBTITLES = [
  'Project overview and surveyor details',
  'Physical layout and infrastructure constraints',
  'Connectivity needs and user count',
  'Existing equipment and cabling assessment',
  'NOC environment, cooling and security',
  'Power availability, backup and solar potential',
  'Site photos and floor plans',
  'Observations, recommendations and network summary',
];

// ─── TYPES ───────────────────────────────────────────────────────────────────

interface SurveyData {
  projectName: string;
  clientName: string;
  location: string;
  gpsCoords: string;
  surveyorName: string;
  date: string;
  numOffices: number;
  floors: number;
  officeSize: string;
  ceilingType: string;
  cablePathways: string;
  obstacles: string;
  usersPerOffice: number;
  internetType: string;
  criticalRooms: string;
  existingISP: string;
  cablingType: string;
  rackAvailability: string;
  serverRoomLocation: string;
  infraPhoto: string;
  serverRoomAvailable: string;
  cooling: string;
  ventilation: string;
  security: string;
  rackSize: string;
  gridHoursPerDay: number;
  generator: string;
  inverter: string;
  backupHours: number;
  loadEstimate: number;
  roofAvailability: string;
  images: string[];
  observations: string;
}

interface SurveyMeta {
  id: string;
  projectName: string;
  clientName: string;
  date: string;
  currentStep: number;
  updatedAt: string;
}

const defaultData = (surveyorName = ''): SurveyData => ({
  projectName: '',
  clientName: '',
  location: '',
  gpsCoords: '',
  surveyorName,
  date: new Date().toISOString().split('T')[0],
  numOffices: 1,
  floors: 1,
  officeSize: '',
  ceilingType: '',
  cablePathways: '',
  obstacles: '',
  usersPerOffice: 1,
  internetType: '',
  criticalRooms: '',
  existingISP: '',
  cablingType: '',
  rackAvailability: '',
  serverRoomLocation: '',
  infraPhoto: '',
  serverRoomAvailable: '',
  cooling: '',
  ventilation: '',
  security: '',
  rackSize: '',
  gridHoursPerDay: 0,
  generator: '',
  inverter: '',
  backupHours: 0,
  loadEstimate: 0,
  roofAvailability: '',
  images: [],
  observations: '',
});

// ─── PRIMITIVES ───────────────────────────────────────────────────────────────

const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  <div className="mb-5">
    <label className="block text-sm font-bold text-gray-800 mb-1.5">{label}</label>
    {hint && <p className="text-xs text-gray-400 mb-1.5">{hint}</p>}
    {children}
  </div>
);

const inputCls =
  'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 bg-white transition-shadow text-gray-800 placeholder-gray-400';

const inputStyle = { '--tw-ring-color': INDIGO + '40' } as React.CSSProperties;

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input {...props} className={inputCls} style={inputStyle} />
);

const Textarea = ({ rows = 3, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...props} rows={rows} className={`${inputCls} resize-none`} style={inputStyle} />
);

const Select = ({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...props} className={inputCls} style={inputStyle}>
    {children}
  </select>
);

const SectionDivider = ({ label }: { label: string }) => (
  <div className="flex items-center gap-3 my-5">
    <div className="flex-1 h-px bg-gray-200" />
    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
    <div className="flex-1 h-px bg-gray-200" />
  </div>
);

// ─── STEP COMPONENTS ─────────────────────────────────────────────────────────

function Step1({
  data,
  update,
  onGPS,
  gpsLoading,
}: {
  data: SurveyData;
  update: (f: keyof SurveyData, v: unknown) => void;
  onGPS: () => void;
  gpsLoading: boolean;
}) {
  return (
    <div>
      <Field label="Project Name">
        <Input
          value={data.projectName}
          onChange={(e) => update('projectName', e.target.value)}
          placeholder="e.g. Covenant University Campus Network"
        />
      </Field>
      <Field label="Client Name">
        <Input
          value={data.clientName}
          onChange={(e) => update('clientName', e.target.value)}
          placeholder="Organisation / Company name"
        />
      </Field>
      <Field label="Location">
        <div className="flex gap-2">
          <Input
            value={data.location}
            onChange={(e) => update('location', e.target.value)}
            placeholder="Address or area description"
          />
          <button
            type="button"
            onClick={onGPS}
            disabled={gpsLoading}
            className="shrink-0 text-white px-4 py-3 rounded-xl text-sm font-semibold active:scale-95 transition-all disabled:opacity-60 flex items-center gap-1.5"
            style={{ backgroundColor: INDIGO }}
          >
            {gpsLoading ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
              </svg>
            )}
            GPS
          </button>
        </div>
        {data.gpsCoords && (
          <div className="mt-2 flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-xl px-3 py-2">
            <span>📌</span>
            <span className="font-mono">{data.gpsCoords}</span>
          </div>
        )}
      </Field>
      <Field label="Surveyor Name">
        <Input
          value={data.surveyorName}
          onChange={(e) => update('surveyorName', e.target.value)}
          placeholder="Your full name"
        />
      </Field>
      <Field label="Survey Date">
        <Input
          type="date"
          value={data.date}
          onChange={(e) => update('date', e.target.value)}
        />
      </Field>
    </div>
  );
}

function Step2({
  data,
  update,
}: {
  data: SurveyData;
  update: (f: keyof SurveyData, v: unknown) => void;
}) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="No. of Offices">
          <Input
            type="number"
            min={1}
            value={data.numOffices}
            onChange={(e) => update('numOffices', Math.max(1, parseInt(e.target.value) || 1))}
          />
        </Field>
        <Field label="No. of Floors">
          <Input
            type="number"
            min={1}
            value={data.floors}
            onChange={(e) => update('floors', Math.max(1, parseInt(e.target.value) || 1))}
          />
        </Field>
      </div>
      <Field label="Average Office Size">
        <Select value={data.officeSize} onChange={(e) => update('officeSize', e.target.value)}>
          <option value="">Select size</option>
          <option>Small (under 20 m²)</option>
          <option>Medium (20–50 m²)</option>
          <option>Large (50–100 m²)</option>
          <option>Open Plan (100 m²+)</option>
        </Select>
      </Field>
      <Field label="Ceiling Type">
        <Select value={data.ceilingType} onChange={(e) => update('ceilingType', e.target.value)}>
          <option value="">Select type</option>
          <option>Concrete slab</option>
          <option>False / dropped ceiling</option>
          <option>Open / industrial ceiling</option>
          <option>Suspended tiles</option>
          <option>Mixed</option>
        </Select>
      </Field>
      <Field label="Cable Pathways Available">
        <Select value={data.cablePathways} onChange={(e) => update('cablePathways', e.target.value)}>
          <option value="">Select option</option>
          <option>Cable trays</option>
          <option>Conduits in walls</option>
          <option>Under raised floor</option>
          <option>Overhead / ceiling</option>
          <option>None – new installation required</option>
        </Select>
      </Field>
      <Field label="Known Obstacles / Challenges" hint="Thick walls, metal partitions, lift shafts, interference sources, etc.">
        <Textarea
          value={data.obstacles}
          onChange={(e) => update('obstacles', e.target.value)}
          placeholder="Describe physical or environmental challenges..."
        />
      </Field>
    </div>
  );
}

function Step3({
  data,
  update,
}: {
  data: SurveyData;
  update: (f: keyof SurveyData, v: unknown) => void;
}) {
  const totalUsers = data.numOffices * data.usersPerOffice;
  return (
    <div>
      <Field label="Average Users per Office">
        <Input
          type="number"
          min={1}
          value={data.usersPerOffice}
          onChange={(e) => update('usersPerOffice', Math.max(1, parseInt(e.target.value) || 1))}
        />
      </Field>
      <div className="mb-5 p-4 rounded-2xl border" style={{ backgroundColor: INDIGO + '0d', borderColor: INDIGO + '30' }}>
        <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: INDIGO }}>
          Total Users (auto-calculated)
        </p>
        <p className="text-4xl font-extrabold" style={{ color: INDIGO }}>{totalUsers}</p>
        <p className="text-xs mt-1" style={{ color: INDIGO + 'aa' }}>
          {data.numOffices} office{data.numOffices !== 1 ? 's' : ''} × {data.usersPerOffice} user{data.usersPerOffice !== 1 ? 's' : ''}
        </p>
      </div>
      <Field label="Internet Connection Type">
        <Select value={data.internetType} onChange={(e) => update('internetType', e.target.value)}>
          <option value="">Select type</option>
          <option>Fibre (FTTH / FTTB)</option>
          <option>Wireless / Microwave radio link</option>
          <option>VSAT / Satellite</option>
          <option>DSL / ADSL</option>
          <option>4G / LTE Broadband</option>
          <option>Multiple / Redundant links</option>
        </Select>
      </Field>
      <Field label="Critical Rooms / Areas" hint="Rooms requiring guaranteed connectivity">
        <Textarea
          value={data.criticalRooms}
          onChange={(e) => update('criticalRooms', e.target.value)}
          placeholder="Conference rooms, server room, executive offices, labs, reception..."
        />
      </Field>
    </div>
  );
}

function Step4({
  data,
  update,
}: {
  data: SurveyData;
  update: (f: keyof SurveyData, v: unknown) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => update('infraPhoto', ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <Field label="Existing ISP / Network Provider">
        <Input
          value={data.existingISP}
          onChange={(e) => update('existingISP', e.target.value)}
          placeholder="MTN, Airtel, Spectranet, none, etc."
        />
      </Field>
      <Field label="Existing Cabling Type">
        <Select value={data.cablingType} onChange={(e) => update('cablingType', e.target.value)}>
          <option value="">Select type</option>
          <option>Cat5e</option>
          <option>Cat6</option>
          <option>Cat6a / Cat7</option>
          <option>Fibre optic</option>
          <option>No existing cabling</option>
          <option>Mixed</option>
        </Select>
      </Field>
      <Field label="Rack / Enclosure Availability">
        <Select value={data.rackAvailability} onChange={(e) => update('rackAvailability', e.target.value)}>
          <option value="">Select option</option>
          <option>Available and suitable</option>
          <option>Available but needs upgrade</option>
          <option>Not available – needs procurement</option>
        </Select>
      </Field>
      <Field label="Server Room / IDF Location">
        <Input
          value={data.serverRoomLocation}
          onChange={(e) => update('serverRoomLocation', e.target.value)}
          placeholder="Floor number, room ID, or description"
        />
      </Field>
      <Field label="Infrastructure Photo">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full border-2 border-dashed border-gray-200 rounded-2xl p-5 text-center hover:border-[#333399]/40 active:border-[#333399] transition-colors"
        >
          {data.infraPhoto ? (
            <img
              src={data.infraPhoto}
              alt="Infrastructure"
              className="max-h-48 mx-auto rounded-xl object-contain"
            />
          ) : (
            <div>
              <p className="text-3xl mb-2">📷</p>
              <p className="text-gray-500 text-sm font-semibold">Tap to add photo</p>
              <p className="text-gray-400 text-xs mt-1">JPG, PNG, HEIC</p>
            </div>
          )}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handlePhoto}
        />
        {data.infraPhoto && (
          <button
            type="button"
            onClick={() => update('infraPhoto', '')}
            className="mt-2 text-xs text-red-500 hover:underline"
          >
            Remove photo
          </button>
        )}
      </Field>
    </div>
  );
}

function Step5({
  data,
  update,
}: {
  data: SurveyData;
  update: (f: keyof SurveyData, v: unknown) => void;
}) {
  return (
    <div>
      <Field label="Room Availability">
        <Select value={data.serverRoomAvailable} onChange={(e) => update('serverRoomAvailable', e.target.value)}>
          <option value="">Select option</option>
          <option>Dedicated room available</option>
          <option>Shared / repurposed space</option>
          <option>Not available – construction required</option>
        </Select>
      </Field>
      <Field label="Cooling / AC System">
        <Input
          value={data.cooling}
          onChange={(e) => update('cooling', e.target.value)}
          placeholder="e.g. Dual 12k BTU ACs"
        />
      </Field>
      <Field label="Ventilation">
        <Select value={data.ventilation} onChange={(e) => update('ventilation', e.target.value)}>
          <option value="">Select option</option>
          <option>Adequate</option>
          <option>Partial – needs improvement</option>
          <option>None</option>
        </Select>
      </Field>
      <Field label="Physical Security">
        <Input
          value={data.security}
          onChange={(e) => update('security', e.target.value)}
          placeholder="e.g. Biometric access, CCTV"
        />
      </Field>
      <Field label="Existing Rack Space (U)">
        <Input
          value={data.rackSize}
          onChange={(e) => update('rackSize', e.target.value)}
          placeholder="e.g. 22U Available"
        />
      </Field>
    </div>
  );
}

function Step6({
  data,
  update,
}: {
  data: SurveyData;
  update: (f: keyof SurveyData, v: unknown) => void;
}) {
  return (
    <div>
      <Field label="Grid Power Hours per Day" hint="Average hours of mains supply available">
        <div className="relative">
          <Input
            type="number"
            min={0}
            max={24}
            value={data.gridHoursPerDay}
            onChange={(e) => update('gridHoursPerDay', Math.min(24, Math.max(0, parseFloat(e.target.value) || 0)))}
            placeholder="0–24"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">
            hrs/day
          </span>
        </div>
      </Field>
      <Field label="Generator Available">
        <Select value={data.generator} onChange={(e) => update('generator', e.target.value)}>
          <option value="">Select option</option>
          <option>Yes – diesel</option>
          <option>Yes – petrol</option>
          <option>Yes – gas</option>
          <option>No</option>
          <option>Planned / under procurement</option>
        </Select>
      </Field>
      <Field label="Inverter / UPS Available">
        <Select value={data.inverter} onChange={(e) => update('inverter', e.target.value)}>
          <option value="">Select option</option>
          <option>Yes – adequate capacity</option>
          <option>Yes – needs upgrade</option>
          <option>No</option>
          <option>Planned</option>
        </Select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Required Backup (hrs)">
          <Input
            type="number"
            min={0}
            value={data.backupHours}
            onChange={(e) => update('backupHours', Math.max(0, parseFloat(e.target.value) || 0))}
            placeholder="Hours"
          />
        </Field>
        <Field label="Load Estimate (kVA)">
          <Input
            type="number"
            min={0}
            value={data.loadEstimate}
            onChange={(e) => update('loadEstimate', Math.max(0, parseFloat(e.target.value) || 0))}
            placeholder="kVA"
          />
        </Field>
      </div>
      <Field label="Roof / Solar Space Available">
        <Select value={data.roofAvailability} onChange={(e) => update('roofAvailability', e.target.value)}>
          <option value="">Select option</option>
          <option>Yes – large usable area</option>
          <option>Yes – limited space</option>
          <option>No / not yet assessed</option>
        </Select>
      </Field>
    </div>
  );
}

function Step7({
  data,
  update,
}: {
  data: SurveyData;
  update: (f: keyof SurveyData, v: unknown) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        update('images', [...data.images, ev.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const removeImage = (index: number) => {
    update('images', data.images.filter((_, i) => i !== index));
  };

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">
        Upload site photos, floor plans, rack photos, or any relevant media.
      </p>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="w-full border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center hover:border-[#333399]/40 transition-colors mb-4"
      >
        <p className="text-3xl mb-2">📷</p>
        <p className="text-gray-600 text-sm font-semibold">Tap to add photos</p>
        <p className="text-gray-400 text-xs mt-1">Multiple images supported</p>
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        capture="environment"
        className="hidden"
        onChange={handleImages}
      />
      {data.images.length > 0 && (
        <>
          <p className="text-xs text-gray-500 mb-2 font-semibold">
            {data.images.length} photo{data.images.length !== 1 ? 's' : ''} added
          </p>
          <div className="grid grid-cols-2 gap-2">
            {data.images.map((img, i) => (
              <div key={i} className="relative">
                <img
                  src={img}
                  alt={`Site photo ${i + 1}`}
                  className="w-full h-36 object-cover rounded-2xl"
                />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-md hover:bg-red-600"
                >
                  ×
                </button>
                <p className="text-xs text-gray-400 text-center mt-1">Photo {i + 1}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Step8({
  data,
  update,
}: {
  data: SurveyData;
  update: (f: keyof SurveyData, v: unknown) => void;
}) {
  return (
    <div>
      <Field label="Observations & Recommendations" hint="General site notes, concerns, special requirements">
        <Textarea
          value={data.observations}
          onChange={(e) => update('observations', e.target.value)}
          rows={6}
          placeholder="Write your site observations, recommendations, red flags, or additional notes here..."
        />
      </Field>
    </div>
  );
}

// ─── SUMMARY PANEL ───────────────────────────────────────────────────────────

function SummaryPanel({ data }: { data: SurveyData }) {
  const totalUsers = data.numOffices * data.usersPerOffice;
  const estimatedSwitches = Math.ceil(totalUsers / 24);
  const estimatedAPs = Math.ceil(totalUsers / 12);
  const estimatedRacks = Math.max(1, Math.ceil(estimatedSwitches / 4));

  const metrics = [
    { icon: '👥', label: 'Total Users', value: totalUsers, sub: `${data.numOffices} offices × ${data.usersPerOffice}`, bg: '#333399' + '12', text: '#333399' },
    { icon: '🔌', label: 'Switches (24-port)', value: estimatedSwitches, sub: '≈ 24 ports per unit', bg: '#00664412', text: '#006644' },
    { icon: '📡', label: 'Access Points', value: estimatedAPs, sub: '1 per 10–15 users', bg: '#55009912', text: '#550099' },
    { icon: '🗄️', label: 'Rack Units', value: estimatedRacks, sub: '~4 switches per rack', bg: '#99440012', text: '#994400' },
  ];

  return (
    <div className="mt-2">
      <SectionDivider label="Network Estimation Summary" />
      <div className="grid grid-cols-2 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-2xl p-4 border" style={{ backgroundColor: m.bg, borderColor: m.text + '30' }}>
            <div className="text-2xl mb-1">{m.icon}</div>
            <div className="text-3xl font-extrabold" style={{ color: m.text }}>{m.value}</div>
            <div className="text-xs font-bold mt-0.5" style={{ color: m.text }}>{m.label}</div>
            <div className="text-xs mt-0.5 opacity-60" style={{ color: m.text }}>{m.sub}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 p-4 bg-gray-50 border border-gray-200 rounded-2xl text-xs text-gray-500 leading-relaxed">
        <strong>Estimates only.</strong> Actual quantities depend on network topology, VLAN design,
        PoE requirements, and redundancy planning.
      </div>
    </div>
  );
}

// ─── PROGRESS BAR ────────────────────────────────────────────────────────────

function ProgressBar({ step, total }: { step: number; total: number }) {
  const pct = Math.round((step / total) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5" style={{ color: INDIGO }}>
        <span className="font-semibold">STEP {step} OF {total}</span>
        <span className="font-bold">{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#dbeafe' }}>
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%`, backgroundColor: INDIGO }}
        />
      </div>
    </div>
  );
}

// ─── MAIN SURVEY APP ─────────────────────────────────────────────────────────

export default function SurveyApp({ surveyId }: { surveyId: string }) {
  const router = useRouter();
  const { data: session } = useSession();

  const [step, setStep] = useState(1);
  const [data, setData] = useState<SurveyData | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const totalSteps = 8;
  const isLoaded = data !== null;

  // ── Load from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(surveyDataKey(surveyId));
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<SurveyData>;
        const base = defaultData(
          session?.user?.displayName || session?.user?.email || ''
        );
        setData({ ...base, ...parsed });
        // Restore step from index
        const index = JSON.parse(localStorage.getItem(SURVEYS_INDEX_KEY) || '[]') as SurveyMeta[];
        const entry = index.find((s) => s.id === surveyId);
        if (entry) setStep(entry.currentStep || 1);
      } else {
        setData(defaultData(session?.user?.displayName || session?.user?.email || ''));
      }
    } catch {
      setData(defaultData());
    }
  }, [surveyId, session]);

  // ── Auto-save + update index
  useEffect(() => {
    if (!data) return;
    try {
      localStorage.setItem(surveyDataKey(surveyId), JSON.stringify(data));
      // Update index
      const index = JSON.parse(localStorage.getItem(SURVEYS_INDEX_KEY) || '[]') as SurveyMeta[];
      const existingIdx = index.findIndex((s) => s.id === surveyId);
      const meta: SurveyMeta = {
        id: surveyId,
        projectName: data.projectName,
        clientName: data.clientName,
        date: data.date,
        currentStep: step,
        updatedAt: new Date().toISOString(),
      };
      if (existingIdx >= 0) {
        index[existingIdx] = meta;
      } else {
        index.unshift(meta);
      }
      localStorage.setItem(SURVEYS_INDEX_KEY, JSON.stringify(index));
      setSavedFlash(true);
      const t = setTimeout(() => setSavedFlash(false), 1800);
      return () => clearTimeout(t);
    } catch {}
  }, [data, step, surveyId]);

  const update = useCallback((field: keyof SurveyData, value: unknown) => {
    setData((prev) => (prev ? { ...prev, [field]: value } : prev));
  }, []);

  const showToast = useCallback((msg: string, duration = 3500) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), duration);
  }, []);

  // ── GPS
  const getGPS = () => {
    if (!navigator.geolocation) {
      showToast('⚠️ GPS not available on this device');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update('gpsCoords', `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`);
        setGpsLoading(false);
        showToast('📌 GPS coordinates captured');
      },
      () => {
        setGpsLoading(false);
        showToast('❌ Unable to get GPS. Check location permissions.');
      },
      { timeout: 10000 },
    );
  };

  // ── Export JSON
  const exportJSON = () => {
    if (!data) return;
    const totalUsers = data.numOffices * data.usersPerOffice;
    const payload = {
      ...data,
      totalUsers,
      estimatedSwitches: Math.ceil(totalUsers / 24),
      estimatedAPs: Math.ceil(totalUsers / 12),
      surveyId,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `survey_${data.projectName || 'draft'}_${data.date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('✅ JSON exported');
  };

  // ── Export CSV
  const exportCSV = () => {
    if (!data) return;
    const totalUsers = data.numOffices * data.usersPerOffice;
    const flat: Record<string, string> = {};
    Object.entries(data).forEach(([key, val]) => {
      if (key === 'images') flat[key] = `${(val as string[]).length} image(s)`;
      else if (key === 'infraPhoto') flat[key] = val ? '1 photo attached' : 'none';
      else flat[key] = String(val);
    });
    flat['totalUsers'] = String(totalUsers);
    flat['estimatedSwitches'] = String(Math.ceil(totalUsers / 24));
    flat['estimatedAPs'] = String(Math.ceil(totalUsers / 12));
    flat['surveyId'] = surveyId;
    flat['exportedAt'] = new Date().toISOString();

    const headers = Object.keys(flat).map((k) => `"${k}"`).join(',');
    const values = Object.values(flat).map((v) => `"${v.replace(/"/g, '""')}"`).join(',');
    const blob = new Blob([`${headers}\n${values}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `survey_${data.projectName || 'draft'}_${data.date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('✅ CSV exported');
  };

  // ── Sync to Google Sheets
  const syncToCloud = async () => {
    if (!data) return;
    if (APPS_SCRIPT_URL.includes('YOUR_GOOGLE')) {
      setSyncMsg('⚠️ Set NEXT_PUBLIC_SURVEY_APPS_SCRIPT_URL in .env.local');
      setTimeout(() => setSyncMsg(''), 5000);
      return;
    }
    setSyncing(true);
    setSyncMsg('');
    const totalUsers = data.numOffices * data.usersPerOffice;
    const payload = {
      ...data,
      infraPhoto: data.infraPhoto ? '[photo attached]' : 'none',
      images: `${data.images.length} image(s)`,
      totalUsers,
      estimatedSwitches: Math.ceil(totalUsers / 24),
      estimatedAPs: Math.ceil(totalUsers / 12),
      surveyId,
      syncedAt: new Date().toISOString(),
    };
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' },
        mode: 'no-cors',
      });
      setSyncMsg('✅ Synced to Google Sheets');
      showToast('☁️ Survey synced to Google Sheets');
    } catch {
      setSyncMsg('❌ Sync failed. Check internet connection.');
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncMsg(''), 6000);
    }
  };

  // ── Navigation
  const handleBack = () => {
    if (step > 1) setStep((s) => s - 1);
    else router.push('/survey');
  };

  const handleNext = () => {
    if (step < totalSteps) setStep((s) => s + 1);
  };

  const renderStep = () => {
    if (!data) return null;
    switch (step) {
      case 1: return <Step1 data={data} update={update} onGPS={getGPS} gpsLoading={gpsLoading} />;
      case 2: return <Step2 data={data} update={update} />;
      case 3: return <Step3 data={data} update={update} />;
      case 4: return <Step4 data={data} update={update} />;
      case 5: return <Step5 data={data} update={update} />;
      case 6: return <Step6 data={data} update={update} />;
      case 7: return <Step7 data={data} update={update} />;
      case 8:
        return (
          <div>
            <Step8 data={data} update={update} />
            <SummaryPanel data={data} />
          </div>
        );
      default: return null;
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-gray-200 mx-auto mb-3 animate-spin" style={{ borderTopColor: INDIGO }} />
          <p className="text-sm text-gray-400">Loading survey…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f6fa]">
      {/* ── Toast ── */}
      {toastMsg && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-sm px-5 py-3 rounded-2xl shadow-xl max-w-xs text-center">
          {toastMsg}
        </div>
      )}

      {/* ── Sticky Header ── */}
      <header className="sticky top-0 z-20 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-md mx-auto px-4 pt-4 pb-3">
          {/* Title row */}
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={handleBack}
              className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5" style={{ color: INDIGO }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <div className="text-center">
              <h1 className="text-sm font-extrabold tracking-widest uppercase" style={{ color: INDIGO }}>
                {data?.projectName || 'New Survey'}
              </h1>
            </div>

            <div className="flex items-center gap-1">
              {savedFlash && (
                <span className="text-[10px] font-semibold text-green-500 mr-1">✓ Saved</span>
              )}
              <button
                onClick={syncToCloud}
                disabled={syncing}
                title="Sync to cloud"
                className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </button>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                title="Sign out"
                className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <ProgressBar step={step} total={totalSteps} />
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="max-w-md mx-auto px-4 pt-5 pb-28">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5 mb-3">
          {/* Step heading */}
          <h2 className="text-xl font-extrabold mb-1" style={{ color: INDIGO }}>
            {STEP_TITLES[step - 1]}
          </h2>
          <p className="text-xs text-gray-400 mb-5">{STEP_SUBTITLES[step - 1]}</p>

          {renderStep()}
        </div>

        {/* ── Export & Sync Panel ── */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-4">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
            Export & Cloud Sync
          </h3>
          <div className="grid grid-cols-2 gap-2 mb-2.5">
            <button
              onClick={exportJSON}
              className="bg-gray-900 text-white py-2.5 px-3 rounded-xl text-xs font-bold hover:bg-gray-800 active:scale-95 transition-all"
            >
              ⬇ Export JSON
            </button>
            <button
              onClick={exportCSV}
              className="bg-gray-600 text-white py-2.5 px-3 rounded-xl text-xs font-bold hover:bg-gray-700 active:scale-95 transition-all"
            >
              ⬇ Export CSV
            </button>
          </div>
          <button
            onClick={syncToCloud}
            disabled={syncing}
            className="w-full text-white py-2.5 px-3 rounded-xl text-xs font-bold active:scale-95 transition-all disabled:opacity-60"
            style={{ backgroundColor: '#16a34a' }}
          >
            {syncing ? '⏳ Syncing to Google Sheets…' : '☁️ Sync to Google Sheets'}
          </button>
          {syncMsg && (
            <p className="text-xs mt-2.5 text-center text-gray-600 leading-relaxed">{syncMsg}</p>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          💾 All data saved locally · Works offline
        </p>
      </main>

      {/* ── Fixed Bottom Navigation ── */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-gray-200 px-4 py-3 z-20">
        <div className="max-w-md mx-auto flex gap-3">
          <button
            onClick={handleBack}
            className="flex-1 bg-white border-2 border-gray-200 text-gray-700 py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </button>
          {step < totalSteps ? (
            <button
              onClick={handleNext}
              className="flex-1 text-white py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition-all flex items-center justify-center gap-2"
              style={{ backgroundColor: INDIGO }}
            >
              Next
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ) : (
            <button
              onClick={syncToCloud}
              disabled={syncing}
              className="flex-1 bg-green-600 text-white py-3.5 rounded-2xl font-bold text-sm active:scale-95 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {syncing ? '⏳ Syncing…' : '☁️ Sync to Cloud'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
