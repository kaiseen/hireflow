
const missingValues = new Set([
    "",
    "n/a",
    "na",
    "null",
    "undefined",
    "unknown",
    "-",
    "not available"
]);

export const cleanText = (value) => {
    const text = String(value ?? "")
        .trim()
        .replace(/\s+/g, " ");

    return missingValues.has(text.toLowerCase())
        ? null
        : text;
};

// Normalize CSV column names
export const normalizeHeader = (header) => {
    return header
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
};

// Normalize candidate name
export const cleanName = (value) => {
    const text = cleanText(value);

    if (!text) return null;

    // Preserve existing mixed-case names
    if (
        text !== text.toLowerCase() &&
        text !== text.toUpperCase()
    ) {
        return text;
    }

    return text.toLowerCase().replace(
        /(^|\s)\p{L}/gu,
        letter => letter.toUpperCase()
    );
};

// Normalize email
export const cleanEmail = (value) => {
    return cleanText(value)?.toLowerCase() || null;
};

// Normalize skills and remove duplicates
export const cleanSkills = (value) => {
    const text = cleanText(value);

    if (!text) return [];

    const skills = text
        .split(/[,;|]/)
        .map(skill => skill.trim())
        .filter(skill => cleanText(skill));

    const uniqueSkills = new Map();

    for (const skill of skills) {
        const key = skill.toLowerCase();

        if (!uniqueSkills.has(key)) {
            uniqueSkills.set(key, skill);
        }
    }

    return [...uniqueSkills.values()];
};

// Normalize experience in years
export const cleanExperience = (value) => {
    const text = cleanText(value)?.toLowerCase();

    if (!text) return null;

    if (["fresher", "no experience"].includes(text)) {
        return 0;
    }

    const match = text.match(
        /^(\d+(?:\.\d+)?)\s*(years?|yrs?|y|months?|mos?)?$/
    );

    if (!match) {
        throw new Error("Invalid experience value");
    }

    let experience = Number(match[1]);

    if (/^(months?|mos?)$/.test(match[2] || "")) {
        experience /= 12;
    }

    if (experience > 60) {
        throw new Error("Experience exceeds 60 years");
    }

    return Number(experience.toFixed(2));
};

// Normalize notice period into days
export const cleanNoticePeriod = (value) => {
    const text = cleanText(value)?.toLowerCase();

    if (!text) return null;

    if (
        ["immediate", "immediately", "available now"]
            .includes(text)
    ) {
        return 0;
    }

    const match = text.match(
        /^(\d+)\s*(days?|d|weeks?|w|months?|m)?$/
    );

    if (!match) {
        throw new Error("Invalid notice period");
    }

    let days = Number(match[1]);

    const unit = match[2] || "days";

    if (/^(weeks?|w)$/.test(unit)) {
        days *= 7;
    }

    if (/^(months?|m)$/.test(unit)) {
        days *= 30;
    }

    if (days > 365) {
        throw new Error("Notice period exceeds 365 days");
    }

    return days;
};

// Normalize availability date
export const cleanDate = (value) => {
    const text = cleanText(value);

    if (!text) return null;

    let year;
    let month;
    let day;

    const iso = text.match(
        /^(\d{4})-(\d{2})-(\d{2})$/
    );

    const indian = text.match(
        /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/
    );

    if (iso) {
        [, year, month, day] = iso;
    } else if (indian) {
        [, day, month, year] = indian;
    } else {
        throw new Error("Unsupported date format");
    }

    const normalized = [
        year,
        month.padStart(2, "0"),
        day.padStart(2, "0")
    ].join("-");

    const date = new Date(
        `${normalized}T00:00:00.000Z`
    );

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== normalized
    ) {
        throw new Error("Invalid calendar date");
    }

    return date.toISOString();
};

// Normalize hiring stage
export const cleanStage = (value) => {
    const text = cleanText(value)?.toLowerCase();

    if (!text) return "Applied";

    const stages = {
        applied: "Applied",
        screening: "Screening",
        interview: "Interview",
        offer: "Offer",
        hired: "Hired",
        rejected: "Rejected"
    };

    if (!stages[text]) {
        throw new Error("Invalid hiring stage");
    }

    return stages[text];
};

// Support alternative column names
const getField = (row, aliases) => {
    for (const alias of aliases) {
        if (cleanText(row[alias]) !== null) {
            return row[alias];
        }
    }

    return null;
};

// Convert raw CSV row into candidate object
export const cleanCandidateRow = (row) => {
    return {
        name: cleanName(
            getField(row, [
                "name",
                "fullname",
                "candidatename"
            ])
        ),

        email: cleanEmail(
            getField(row, [
                "email",
                "emailaddress",
                "candidateemail"
            ])
        ),

        phone: cleanText(
            getField(row, [
                "phone",
                "mobile",
                "phonenumber",
                "contactnumber"
            ])
        ) || "",

        skills: cleanSkills(
            getField(row, [
                "skills",
                "technicalskills",
                "skillset"
            ])
        ),

        experience: cleanExperience(
            getField(row, [
                "experience",
                "experienceyears",
                "yearsofexperience",
                "totalexperience"
            ])
        ),

        noticePeriod: cleanNoticePeriod(
            getField(row, [
                "noticeperiod",
                "noticeperioddays",
                "notice"
            ])
        ),

        availabilityDate: cleanDate(
            getField(row, [
                "availabilitydate",
                "availablefrom",
                "joiningdate"
            ])
        ),

        stage: cleanStage(
            getField(row, [
                "stage",
                "hiringstage",
                "status"
            ])
        ),

        source: "CSV Import"
    };
};
