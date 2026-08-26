"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Flag, ToggleLeft, ToggleRight, Save, RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react";

// ✅ FIX 15 & 16: Updated Types (description can be null, id is strictly string)
type FeatureFlag = {
    id: string;
    key: string;
    name: string;
    description: string | null;
    isEnabled: boolean;
    rolloutPercentage: number;
};

export default function FeatureFlagsDashboard() {
    const [flags, setFlags] = useState<FeatureFlag[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    // ✅ FIX 13: Added dirty state
    const [isDirty, setIsDirty] = useState(false);

    // ✅ FIX 1: Replaced alert() with proper UI state
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // ✅ FIX 3 & 14: Extracted fetch logic for reuse & added complete error handling
    const loadFlags = useCallback(async () => {
        try {
            setIsLoading(true);
            setErrorMessage("");
            
            const res = await fetch("/api/admin/feature-flags");
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to load feature flags");
            }

            setFlags(data);
            setIsDirty(false); // Reset dirty state on fresh load
        } catch (error: unknown) {
            setErrorMessage(error instanceof Error ? error.message : "Failed to load feature flags");
        } finally {
            setIsLoading(false);
        }
    }, []);

    // 1. FETCH REAL DATA FROM DATABASE
    useEffect(() => {
        loadFlags();
    }, [loadFlags]);

    // ✅ FIX 4: Functional state updates using `prev`
    const handleToggle = (key: string) => {
        setIsDirty(true);
        setErrorMessage("");
        setSuccessMessage("");
        setFlags(prev => prev.map(f => f.key === key ? { ...f, isEnabled: !f.isEnabled } : f));
    };

    const handleSliderChange = (key: string, val: number) => {
        setIsDirty(true);
        setErrorMessage("");
        setSuccessMessage("");
        setFlags(prev => prev.map(f => f.key === key ? { ...f, rolloutPercentage: val } : f));
    };

    // 2. SAVE CHANGES TO DATABASE
    const handleSaveChanges = async () => {
        if (!isDirty) return;
        
        setIsSaving(true);
        setErrorMessage("");
        setSuccessMessage("");

        try {
            // ✅ FIX 7: Sending only the exact mutated fields, not the whole object
            const payload = {
                flags: flags.map(({ key, isEnabled, rolloutPercentage }) => ({
                    key,
                    isEnabled,
                    rolloutPercentage
                }))
            };

            const res = await fetch("/api/admin/feature-flags", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            // ✅ FIX 2: Proper backend error parsing
            if (!res.ok) {
                throw new Error(data.error || "Failed to save feature flags");
            }

            setSuccessMessage("Live rollout settings updated successfully!");
            
            // ✅ FIX 14: Refresh from server to get canonical values
            await loadFlags(); 
            
            setTimeout(() => setSuccessMessage(""), 4000);
        } catch (error: unknown) {
            setErrorMessage(error instanceof Error ? error.message : "Failed to save changes.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0B0F17] text-white p-6 md:p-10">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* HEADER */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#131A29]/80 border border-white/10 p-6 rounded-3xl backdrop-blur-md shadow-2xl">
                    <div className="flex items-center gap-4">
                        <Link href="/admin" className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">
                            <ArrowLeft className="w-5 h-5 text-gray-400" />
                        </Link>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-black text-white flex items-center gap-3">
                                Feature Flags <Flag className="w-7 h-7 text-emerald-400" />
                            </h1>
                            <p className="text-sm text-gray-400 mt-1">Control gradual rollouts and toggle platform capabilities instantly.</p>
                        </div>
                    </div>

                    <button
                        onClick={handleSaveChanges}
                        // ✅ FIX 13: Disabled if not dirty or while saving/loading
                        disabled={isSaving || isLoading || !isDirty}
                        className="px-6 py-3 bg-emerald-500 text-[#0B0F17] font-black rounded-xl hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                        {isSaving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        {isSaving ? "Deploying..." : "Save Rollout Settings"}
                    </button>
                </div>

                {/* GLOBAL ALERTS */}
                {errorMessage && (
                    <div role="alert" className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <p className="text-sm font-medium">{errorMessage}</p>
                    </div>
                )}
                
                {successMessage && (
                    <div role="status" className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <p className="text-sm font-medium">{successMessage}</p>
                    </div>
                )}

                {/* LOADING STATE */}
                {isLoading ? (
                    <div className="flex justify-center items-center py-20 text-gray-500">
                        <RefreshCw className="w-8 h-8 animate-spin" />
                    </div>
                ) : (
                    /* FLAGS LIST */
                    <div className="grid grid-cols-1 gap-6">
                        {/* ✅ FIX 17: Empty State handling */}
                        {flags.length === 0 ? (
                            <div className="text-center p-10 bg-white/5 border border-white/10 rounded-2xl border-dashed text-gray-400">
                                <Flag className="w-10 h-10 opacity-30 mx-auto mb-3" />
                                <p className="font-medium text-white">No feature flags configured.</p>
                                <p className="text-xs mt-1">Add feature flags in your database to control rollouts.</p>
                            </div>
                        ) : (
                            flags.map((flag) => (
                                <div key={flag.key} className="bg-[#131A29] border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                    <div className="space-y-2 max-w-xl">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs text-[#4F9DDE] font-mono px-2.5 py-1 bg-[#4F9DDE]/10 rounded-lg border border-[#4F9DDE]/20">
                                                {flag.key}
                                            </span>
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${flag.isEnabled ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'}`}>
                                                {flag.isEnabled ? `Active (${flag.rolloutPercentage}% Traffic)` : 'Globally Disabled'}
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-bold text-white">{flag.name}</h3>
                                        {/* ✅ FIX 15: Handle null descriptions gracefully */}
                                        <p className="text-xs text-gray-400 leading-relaxed">{flag.description || "No description provided."}</p>
                                    </div>

                                    <div className="flex flex-col md:flex-row items-center gap-6 w-full md:w-auto bg-[#0B0F17] p-5 rounded-2xl border border-white/5">
                                        <div className="w-full md:w-48 space-y-2">
                                            <div className="flex justify-between text-xs font-bold text-gray-400">
                                                {/* ✅ FIX 11: Accessible label for range input */}
                                                <label htmlFor={`rollout-${flag.key}`}>Rollout</label>
                                                <span className="text-emerald-400 font-mono">{flag.rolloutPercentage}%</span>
                                            </div>
                                            <input
                                                id={`rollout-${flag.key}`}
                                                type="range"
                                                min="0"
                                                max="100"
                                                disabled={isSaving} // ✅ FIX 12: Lock interactions during save
                                                value={flag.rolloutPercentage}
                                                onChange={(e) => handleSliderChange(flag.key, Number(e.target.value))}
                                                className={`w-full bg-gray-700 rounded-lg h-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${flag.rolloutPercentage === 0 ? 'accent-gray-500' :
                                                    flag.rolloutPercentage < 50 ? 'accent-amber-500' : 'accent-emerald-400'
                                                }`}
                                            />
                                        </div>

                                        <button
                                            // ✅ FIX 10: Complete accessibility attributes for Switch toggle
                                            type="button"
                                            role="switch"
                                            aria-checked={flag.isEnabled}
                                            aria-label={`Toggle ${flag.name}`}
                                            disabled={isSaving} // ✅ FIX 12
                                            onClick={() => handleToggle(flag.key)}
                                            className={`p-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed ${flag.isEnabled ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-white/5 text-gray-500 border border-white/10'}`}
                                        >
                                            {flag.isEnabled ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}