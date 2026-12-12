
import test from "node:test";
import assert from "node:assert/strict";

import {
    chunkText
} from "../src/services/chunkingService.js";

test("creates a chunk for short text", () => {

    const result = chunkText([
        {
            page: 1,
            text: "Company HR policy"
        }
    ]);

    assert.equal(result.length, 1);
});

test("preserves page number", () => {

    const result = chunkText([
        {
            page: 4,
            text: "Notice period is 30 days"
        }
    ]);

    assert.equal(result[0].page, 4);
});

test("splits large text into chunks", () => {

    const result = chunkText([
        {
            page: 1,
            text: "A".repeat(2500)
        }
    ]);

    assert.equal(result.length, 3);

    assert.ok(
        result.every(chunk =>
            chunk.text.length <= 1000
        )
    );
});

test("preserves chunk overlap", () => {

    const result = chunkText(
        [
            {
                page: 1,
                text: "abcdefghijklmnopqrstuvwxyz"
            }
        ],
        10,
        3
    );

    assert.equal(
        result[0].text.slice(-3),
        result[1].text.slice(0, 3)
    );
});

test("ignores empty text", () => {

    const result = chunkText([
        {
            page: 1,
            text: "    "
        }
    ]);

    assert.equal(result.length, 0);
});

test("rejects invalid overlap", () => {

    assert.throws(() =>
        chunkText([], 100, 100)
    );
});

test("preserves null page for TXT documents", () => {

    const result = chunkText([
        {
            page: null,
            text: "Sample policy"
        }
    ]);

    assert.equal(result[0].page, null);
});
