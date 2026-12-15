import React, { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { WorkTypePicker } from "../src/features/works/WorkTypePicker";
import { sortWorkTypes, workCategories } from "../src/features/works/workCategories";

afterEach(cleanup);
it("matches home category order without mutating API results",()=>{
  const source=[...workCategories].reverse();const original=source.map(type=>type.code);
  expect(sortWorkTypes(source).map(type=>type.code)).toEqual(workCategories.map(type=>type.code));
  expect(source.map(type=>type.code)).toEqual(original);
});
const types=[{type_id:"digital",code:"digital-art",name_en:"Digital Art",name_ar:"فن رقمي"},{type_id:"other",code:"other",name_en:"Other",name_ar:"أخرى"}];
function Picker({disabled=false}:{disabled?:boolean}){const [value,setValue]=useState<string[]>([]);return <WorkTypePicker types={types} value={value} onChange={setValue} disabled={disabled}/>;}
it.each(["en","ar"])("selects two localized work types using native checkboxes (%s)",language=>{
  render(<MemoryRouter initialEntries={[`/${language}/upload`]}><I18nProvider><Picker/></I18nProvider></MemoryRouter>);
  const first=screen.getByRole("checkbox",{name:language==="en"?"Digital Art":"فن رقمي"}) as HTMLInputElement;
  const second=screen.getByRole("checkbox",{name:language==="en"?"Other":"أخرى"}) as HTMLInputElement;
  expect(first.checked || second.checked).toBe(false);expect(first.name).toBe(second.name);
  fireEvent.click(first);expect(first.checked).toBe(true);
  fireEvent.click(second);expect(second.checked).toBe(true);expect(first.checked).toBe(true);
  expect(first.closest(".work-type-option")?.querySelector(".work-type-icon")).toBeTruthy();
  expect(second.closest(".work-type-option")?.querySelector(".work-type-icon")).toBeNull();
});
it("disables the type group while an upload is busy",()=>{
  const {container}=render(<MemoryRouter><I18nProvider><Picker disabled/></I18nProvider></MemoryRouter>);
  expect(container.querySelector("fieldset")?.disabled).toBe(true);
});
