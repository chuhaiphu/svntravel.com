import { useState } from 'react';

//
// ─── FieldErrors<FieldName> ─────────────────────────────────────────────────
// One error message per field, keyed by the field's own name.
// FieldErrors<'email' | 'password'>  →  { email?: string; password?: string }
//
// A field key is present ONLY while that field is invalid.
//
// Why FieldName is a generic instead of hardcoding `string`:
//   Partial<Record<string, string>> would accept ANY string as a key — errors.emial = '...'
//   would compile with no warning, and the editor could not autocomplete real field names
//   because it has no list of what the real names are.
//   Making FieldName a generic ties the allowed keys to each caller's own field set,
//   so a typo'd key is a compile error and the editor autocompletes the real ones.
export type FieldErrors<FieldName extends string> = Partial<Record<FieldName, string>>;

//
// ─── FormValidationResult<ValidatedData, FieldName> ─────────────────────────────────
// The shape a validate function must return exactly one of two shapes:
//   success: true   →  { success: true;  data: ValidatedData }
//   success: false  →  { success: false; fieldErrors: FieldErrors<FieldName> }
export type FormValidationResult<ValidatedData, FieldName extends string> =
  | { success: true; data: ValidatedData }
  | { success: false; fieldErrors: FieldErrors<FieldName> };

//
// ─── FormValidator<FieldValues, FieldName, ValidatedData> ───────────────────────────
// The shape of the validate FUNCTION itself (not just its return value).
// Reads as: "a function that takes one argument of type FieldValues,
//            and returns a FormValidationResult<ValidatedData, FieldName>".
export type FormValidator<
  FieldValues,
  FieldName extends string,
  ValidatedData = FieldValues,
> = (values: FieldValues) => FormValidationResult<ValidatedData, FieldName>;

/**
 * Controlled state for a form,
 * with per-field validation errors and a "reward early, punish late" typing UX.
 *
 * @param initialFieldValues - The saved value of every field,
 *   or the starting value of every field in a form that creates a record.
 *   The hook reads it again on every render, and its shape defines FieldValues.
 * @param validate - Called when `validateAll` or `validateField` is invoked,
 * and after `setFieldValue` or `setFieldValues` is invoked while there is at least one fieldErrors.
 */
export function useForm<
  FieldValues extends Record<string, unknown>,
  //
  // `FieldName extends Extract<keyof FieldValues, string> = Extract<keyof FieldValues, string>`
  //
  //   BEFORE `=` (constraint — a boundary on what FieldName is allowed to be).
  //   AFTER `=` (default — what to assume when the caller says nothing).
  //
  // `Extract<keyof FieldValues, string>` = extracts only the string property names from FieldValues.
  // e.g. for { description: string; unitPrice: string }, it gives 'description' | 'unitPrice'
  FieldName extends Extract<keyof FieldValues, string> = Extract<keyof FieldValues, string>,
  ValidatedData = FieldValues,
>(
  initialFieldValues: FieldValues,
  validate: FormValidator<FieldValues, FieldName, ValidatedData>,
) {
  // draftFieldValues holds only the fields that the user changed, until reset removes them.
  const [formState, setFormState] = useState<{
    draftFieldValues: Partial<FieldValues>;
    fieldErrors: FieldErrors<FieldName>;
  }>({ draftFieldValues: {}, fieldErrors: {} });
  const { draftFieldValues, fieldErrors } = formState;

  // initialFieldValues is read outside useState, so every render uses its latest value.
  // draftFieldValues is spread last, so a value that the user typed overrides the saved value.
  // fieldValues is therefore correct at every step, as this example of a price field shows:
  //
  //   Step                          initialFieldValues  draftFieldValues  fieldValues
  //   1. The form opens.            500000              empty             500000
  //   2. A colleague saves 600000.  600000              empty             600000
  //   3. The user types 650000.     600000              650000            650000
  //   4. The app saves 650000.      650000              empty             650000
  //   5. A colleague saves 700000.  700000              empty             700000
  //
  // Steps 2 and 5 include the refresh that loads the new price.
  const fieldValues: FieldValues = { ...initialFieldValues, ...draftFieldValues };

  function revalidateFieldErrors(
    prevFieldErrors: FieldErrors<FieldName>,
    currentDraftFieldValues: Partial<FieldValues>,
  ): FieldErrors<FieldName> {
    // Punish late: a field that has never failed stays silent while the user types,
    // even if what they're typing right now is invalid — errors only start appearing
    // via validateAll() (the submit attempt).
    const fieldList = Object.keys(prevFieldErrors) as FieldName[];
    if (fieldList.length === 0) return prevFieldErrors;

    // Reward early: once a field HAS failed, every further keystroke re-validates it,
    // so its error disappears the instant the value becomes valid again.
    const result = validate({ ...initialFieldValues, ...currentDraftFieldValues });

    const currentFieldErrors = { ...prevFieldErrors };
    for (const field of fieldList) {
      const currentFieldError = result.success ? undefined : result.fieldErrors[field];
      if (currentFieldError) currentFieldErrors[field] = currentFieldError;
      else delete currentFieldErrors[field];
    }
    return currentFieldErrors;
  }

  // Updates exactly ONE field per call.
  function setFieldValue<Field extends FieldName>(field: Field, value: FieldValues[Field]) {
    setFormState((prevFormState) => {
      const currentDraftFieldValues = { ...prevFormState.draftFieldValues, [field]: value };
      return {
        draftFieldValues: currentDraftFieldValues,
        fieldErrors: revalidateFieldErrors(prevFormState.fieldErrors, currentDraftFieldValues),
      };
    });
  }

  const setFieldValues = (changedFieldValues: Partial<FieldValues>) => {
    setFormState((prevFormState) => {
      const currentDraftFieldValues = {
        ...prevFormState.draftFieldValues,
        ...changedFieldValues,
      };
      return {
        draftFieldValues: currentDraftFieldValues,
        fieldErrors: revalidateFieldErrors(prevFormState.fieldErrors, currentDraftFieldValues),
      };
    });
  };

  // Runs validate() on everything at once — the "submit" check.
  // Valid   → clear all fieldErrors, return the ValidatedData.
  // Invalid → populate fieldErrors for every failing field, return null.
  function validateAll(): ValidatedData | null {
    const result = validate(fieldValues);
    if (result.success) {
      setFormState((prevFormState) => ({ ...prevFormState, fieldErrors: {} }));
      return result.data;
    }
    const currentFieldErrors = result.fieldErrors;
    setFormState((prevFormState) => ({ ...prevFormState, fieldErrors: currentFieldErrors }));
    return null;
  }

  // Runs validate() for ONE field — the check a box that saves when it loses focus makes.
  // Sets or clears that field's error alone and reports whether it passed.
  function validateField(field: FieldName): boolean {
    const result = validate(fieldValues);
    const currentFieldError = result.success ? undefined : result.fieldErrors[field];

    setFormState((prevFormState) => {
      const currentFieldErrors = { ...prevFormState.fieldErrors };
      if (currentFieldError) currentFieldErrors[field] = currentFieldError;
      else delete currentFieldErrors[field];
      return { ...prevFormState, fieldErrors: currentFieldErrors };
    });
    return !currentFieldError;
  }

  // Drops the errors of the given fields.
  function clearFieldErrors(fieldList: FieldName[]) {
    setFormState((prevFormState) => {
      const currentFieldErrors = { ...prevFormState.fieldErrors };
      for (const field of fieldList) {
        delete currentFieldErrors[field];
      }
      return { ...prevFormState, fieldErrors: currentFieldErrors };
    });
  }

  // Removes the draft and the error of each given field, or of every field when no list is given.
  // These fields then show their values in initialFieldValues again.
  function reset(fieldList?: FieldName[]) {
    if (!fieldList) {
      setFormState({ draftFieldValues: {}, fieldErrors: {} });
      return;
    }

    setFormState((prevFormState) => {
      const currentDraftFieldValues = { ...prevFormState.draftFieldValues };
      const currentFieldErrors = { ...prevFormState.fieldErrors };
      for (const field of fieldList) {
        delete currentDraftFieldValues[field];
        delete currentFieldErrors[field];
      }
      return { draftFieldValues: currentDraftFieldValues, fieldErrors: currentFieldErrors };
    });
  }

  return {
    fieldValues,
    fieldErrors,
    setFieldValue,
    setFieldValues,
    validateAll,
    validateField,
    clearFieldErrors,
    reset,
  };
}
