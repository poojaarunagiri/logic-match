import React, { useState } from "react";
import { api } from "../services/api";
import { Upload, FileText, CheckCircle2, Binary, Sparkles, ArrowRight, ShieldCheck, FileCheck, Layers } from "lucide-react";

export function ResumeUploadPage({ setCurrentPage }) {
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("file"); // "file" | "text"

  const sampleResume = `Pooja Sharma
Email: pooja@logicmatch.edu | Phone: +91 98450 11223
Education: B.Tech in Information Technology
Experience: 2 Years of Full Stack Software Development

Skills:
- Frontend: HTML5, CSS3, JavaScript, React.js, Tailwind CSS
- Backend: Node.js, Express, REST APIs
- Database: MongoDB, SQLite, MySQL
- Core CS: Data Structures, Algorithms, Discrete Mathematics

Certifications:
- NPTEL Discrete Mathematics Specialization
- Meta Front-End Developer Professional Certificate`;

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf" || droppedFile.name.endsWith(".pdf")) {
        setFile(droppedFile);
        setError("");
      } else {
        setError("Please drop a PDF file.");
      }
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError("");
    setUploading(true);
    try {
      let res;
      if (mode === "file") {
        if (!file) {
          setError("Please select a PDF resume file.");
          setUploading(false);
          return;
        }
        const formData = new FormData();
        formData.append("resume", file);
        res = await api.uploadResume(formData);
      } else {
        if (!resumeText.trim()) {
          setError("Please paste resume text.");
          setUploading(false);
          return;
        }
        res = await api.parseResumeText(resumeText);
      }
      setUploadResult(res);
    } catch (err) {
      setError(err.message || "Failed to process resume");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600">
            Automated Knowledge Ingestion
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800">
            PDF & NLP Parser
          </span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Resume Upload & Fact Extraction</h1>
        <p className="text-xs text-slate-500">
          Upload your PDF resume. The system extracts structured attributes and translates them into First-Order Predicates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Upload Box (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          {/* Mode Switcher */}
          <div className="flex p-1 bg-slate-100 rounded-xl">
            <button
              onClick={() => setMode("file")}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
                mode === "file" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload PDF File</span>
            </button>
            <button
              onClick={() => {
                setMode("text");
                if (!resumeText) setResumeText(sampleResume);
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
                mode === "text" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Paste Resume Text</span>
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          {mode === "file" ? (
            <form onSubmit={handleUpload} className="space-y-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`p-8 border-2 border-dashed rounded-3xl text-center space-y-4 transition ${
                  isDragging
                    ? "border-indigo-600 bg-indigo-50/50"
                    : "border-slate-300 hover:border-indigo-400 bg-white"
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-800">
                    {file ? file.name : "Drag and drop your PDF resume here"}
                  </p>
                  <p className="text-xs text-slate-500">PDF documents up to 10MB</p>
                </div>

                <div className="pt-2">
                  <label className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 cursor-pointer transition">
                    Browse Files
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={(e) => setFile(e.target.files[0])}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={uploading || !file}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 disabled:opacity-50 transition shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-1.5"
              >
                <span>{uploading ? "Extracting & Generating Predicates..." : "Parse PDF & Generate Facts"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-700">Raw Resume Text</label>
                  <button
                    type="button"
                    onClick={() => setResumeText(sampleResume)}
                    className="text-[11px] text-indigo-600 font-semibold hover:underline"
                  >
                    Load Sample Resume
                  </button>
                </div>
                <textarea
                  rows={10}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="w-full p-3 rounded-2xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <button
                type="submit"
                disabled={uploading || !resumeText.trim()}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 disabled:opacity-50 transition shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-1.5"
              >
                <span>{uploading ? "Extracting & Generating Predicates..." : "Parse Text & Generate Facts"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Extracted Information & Predicates (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          {uploadResult ? (
            <div className="space-y-4">
              {/* Extracted Info Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Extracted Candidate Information
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                    Extraction Complete
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Candidate</span>
                    <strong className="text-slate-800">{uploadResult.extracted_info?.full_name}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Degree</span>
                    <strong className="text-slate-800">{uploadResult.extracted_info?.education_degree}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Experience</span>
                    <strong className="text-slate-800">{uploadResult.extracted_info?.experience_years} Years</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Certifications</span>
                    <strong className="text-slate-800">
                      {uploadResult.extracted_info?.certifications?.join(", ") || "None"}
                    </strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase mb-1">Extracted Skills</span>
                  <div className="flex flex-wrap gap-1">
                    {uploadResult.extracted_info?.skills?.map((s, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Generated Facts Card */}
              <div className="bg-slate-900 text-slate-200 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-indigo-400 font-bold uppercase tracking-wider text-[11px]">
                    Auto-Generated Predicate Facts
                  </span>
                  <span className="text-[10px] text-emerald-400">All Evaluated to TRUE</span>
                </div>

                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {uploadResult.generated_predicates?.map((p, idx) => (
                    <div key={idx} className="p-2 rounded bg-slate-800/80 border border-slate-700 flex items-center justify-between text-indigo-300">
                      <span>{p.predicate}</span>
                      <span className="text-[10px] font-bold text-emerald-400">= TRUE</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-800 text-right">
                  <button
                    onClick={() => setCurrentPage("available-jobs")}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition"
                  >
                    Browse & Test Against Jobs →
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-slate-100/80 border border-slate-200 text-center text-slate-500 text-xs space-y-2">
              <Binary className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="font-bold text-slate-700">No Resume Parsed Yet</p>
              <p className="max-w-xs mx-auto text-[11px]">
                Upload your PDF resume on the left to see instant entity extraction and auto-generated discrete logic facts.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
