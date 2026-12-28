import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRequirements as check, compareMatches } from '../src/lib/scholarshipMatch.ts';

const example = { min_gpa: 3.5, eligible_fields: ["Computer Science"], eligible_education_levels: ["Undergraduate"] };
const student = { field_of_study: "Computer Science", education_level: "Bachelor's Degree" };
const today = "2026-02-28";

test("a GPA below the minimum stays a conflict even when two other checks match", () => {
  const result = check({...student, gpa: 3.2}, example);
  assert.equal(result.status, "conflict");
  assert.equal(result.matched, 2);
  assert.equal(result.checks.find(c => c.label === "GPA").status, "conflict");
  assert.equal(check({...student, gpa: 3.5}, example).status, "match");
  assert.equal(check(student, example).status, "review");
});

test("missing profiles, empty rules and open lists never produce a confident match", () => {
  assert.deepEqual(check(null, example), check(undefined, example));
  assert.equal(check(null, example).status, "review");
  assert.equal(check(student, {}).checks.length, 0);
  assert.equal(check(student, {eligible_genders: [" All "]}).status, "review");
  assert.equal(check({}, {eligible_nationalities: ["", "  "]}).checks.length, 0);
});

test("zero and missing grades differ and incompatible scales require review", () => {
  for (const gpa of [null, undefined, -1, 4.1, NaN, Infinity]) {
    assert.equal(check({gpa}, {min_gpa: 3}).status, "review");
  }
  assert.equal(check({gpa: 0}, {min_gpa: 3}).status, "conflict");
  assert.equal(check({gpa: 0}, {min_gpa: 0}).status, "match");
  assert.equal(check({gpa: 3.5}, {min_gpa: 75}).status, "review");
});

test("age boundaries use calendar dates on either side of a birthday", () => {
  const rules = {min_age: 18, max_age: 25};
  for (const [date_of_birth,expected] of [
    ["2008-02-28","match"],["2008-02-29","conflict"],
    ["2000-02-28","conflict"],["2000-02-29","match"],
    ["not a date","review"],["2001-02-29","review"],["2030-01-01","review"],[null,"review"],
  ]) {
    const result = check({date_of_birth}, rules, today);
    assert.equal(result.status, expected);
    assert.equal(result.checks[0].status, expected);
    if (expected === "conflict") assert.match(result.checks[0].explanation,/Outside/);
  }
  assert.equal(check({date_of_birth:"2005-01-01"}, {min_age:24,max_age:18},today).status,"review");
});

test("academic level names are normalized without matching graduate inside undergraduate", () => {
  assert.equal(check(student,{eligible_education_levels:["Graduate"]}).status,"conflict");
  const graduate = {education_level: "Master’s Degree"};
  assert.equal(check(graduate, {eligible_education_levels:[" UNDERGRADUATE "]}).status,"conflict");
  assert.equal(check(graduate, {eligible_education_levels:["Graduate"]}).status,"match");
  assert.equal(check(graduate, {eligible_education_levels:["Master's"]}).status,"match");
  assert.equal(check({field_of_study:"Art"},{eligible_fields:["Artificial Intelligence"]}).status,"conflict");
});

test("ambiguity, non-disclosure and default need flags demand review", () => {
  assert.equal(check({gender:"prefer-not-to-say"},{eligible_genders:["Female"]}).status,"review");
  assert.equal(check({nationality:"Canada"},{eligible_nationalities:["International"]}).status,"review");
  assert.equal(check({country_of_residence:"Japan"},{eligible_countries:["JP"]}).status,"review");
  assert.equal(check({nationality:"UAE"},{eligible_nationalities:["United Arab Emirates"]}).status,"review");
  assert.equal(check(student,{eligible_fields:["STEM"]}).status,"review");
  for (const financial_need of [null, false, undefined]) {
    assert.equal(check({financial_need},{financial_need_required:true}).status,"review");
  }
  assert.equal(check({financial_need:true},{financial_need_required:true}).status,"match");
});

test("residence and nationality are separate, and conflicts outrank unknown facts", () => {
  const r=check({country_of_residence:"India",nationality:"France"},
    {eligible_countries:["India"], eligible_nationalities:["Japan"], min_gpa:2.5});
  assert.equal(r.status,"conflict");
  assert.equal(r.matched,1);
  assert.equal(r.checks.length,3);
});

test("for every pair of known, unknown and conflicting checks, order is deterministic", () => {
  const rows=[];
  for (const gpa of [3.5, null, 2.8]) {
    for (const gender of ["female",null,"male"]) {
      const match=check({gpa,gender},{min_gpa:3.5,eligible_genders:["Female"]});
      const expected=gpa===2.8 || gender==="male" ? "conflict" : gpa===null || gender===null ? "review" : "match";
      assert.equal(match.status,expected);
      rows.push({match});
    }
  }
  const ordered=rows.sort(compareMatches);
  assert.deepEqual(ordered.map(x=>x.match.status),["match","review","review","review",...Array(5).fill("conflict")]);
  assert.equal(ordered[3].match.matched,0);
});
