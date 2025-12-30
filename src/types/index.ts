export type SubstanceId = string;

export type Substance = {
    id: SubstanceId;
    label: string;
    lastUseISO: string; // YYYY-MM-DD
};

export type RelapsesMap = Record<string, true>; // isoDate -> true

export interface UserTrack {
    id: string;
    user_id: string;
    track: SubstanceId;
    label: string;
    last_use_day: string;
    created_at: string;
    updated_at: string;
}

export interface Relapse {
    id: string;
    user_id: string;
    track: SubstanceId;
    day: string;
    note: string | null;
    created_at: string;
}
