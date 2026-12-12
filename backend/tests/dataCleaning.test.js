
import test from "node:test";
import assert from "node:assert/strict";

import {
    cleanName,
    cleanEmail,
    cleanSkills,
    cleanExperience,
    cleanNoticePeriod,
    cleanDate,
    cleanStage
} from "../src/services/dataCleaningService.js";

test("normalizes candidate name", () => {
    assert.equal(
        cleanName("  rahul sharma  "),
        "Rahul Sharma"
    );
});

test("normalizes email", () => {
    assert.equal(
        cleanEmail(" RAHUL@EXAMPLE.COM "),
        "rahul@example.com"
    );
});

test("removes duplicate skills", () => {
    assert.deepEqual(
        cleanSkills("React;Node.js;react"),
        ["React", "Node.js"]
    );
});

test("normalizes immediate notice period", () => {
    assert.equal(
        cleanNoticePeriod("Immediate"),
        0
    );
});

test("converts weeks into days", () => {
    assert.equal(
        cleanNoticePeriod("2 weeks"),
        14
    );
});

test("converts months into days", () => {
    assert.equal(
        cleanNoticePeriod("1 month"),
        30
    );
});

test("preserves unknown notice period", () => {
    assert.equal(
        cleanNoticePeriod("N/A"),
        null
    );
});

test("rejects invalid notice period", () => {
    assert.throws(
        () => cleanNoticePeriod("abc")
    );
});

test("normalizes experience", () => {
    assert.equal(
        cleanExperience("2.5 years"),
        2.5
    );
});

test("converts months of experience", () => {
    assert.equal(
        cleanExperience("6 months"),
        0.5
    );
});

test("preserves unknown experience", () => {
    assert.equal(
        cleanExperience("N/A"),
        null
    );
});

test("normalizes Indian date format", () => {
    assert.equal(
        cleanDate("25/12/2026"),
        "2026-12-25T00:00:00.000Z"
    );
});

test("rejects impossible calendar date", () => {
    assert.throws(
        () => cleanDate("31/02/2027")
    );
});

test("normalizes hiring stage", () => {
    assert.equal(
        cleanStage("interview"),
        "Interview"
    );
});
