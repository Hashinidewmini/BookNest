import React, { type ComponentProps } from 'react';
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';

import { TextField } from './TextField';

type FormTextFieldProps<T extends FieldValues> = Omit<
  ComponentProps<typeof TextField>,
  'value' | 'onChangeText' | 'onBlur' | 'error' | 'ref'
> & {
  /** The `control` object from `useForm()`. */
  control: Control<T>;
  /** Which form field this input edits, e.g. "username". Checked by TypeScript. */
  name: FieldPath<T>;
};

/**
 * A `TextField` connected to react-hook-form.
 * `Controller` gives it the field's value, change/blur handlers and ref,
 * and the zod error message (if any) is shown under the input.
 */
export function FormTextField<T extends FieldValues>({
  control,
  name,
  ...textFieldProps
}: FormTextFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          {...textFieldProps}
          ref={field.ref}
          value={field.value}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
