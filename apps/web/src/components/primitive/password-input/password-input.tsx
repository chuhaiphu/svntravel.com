'use client';

import { PASSWORD_MAX_LENGTH } from '@svntravel/contract';
import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

import { TextInput, type TextInputProps } from '@/components/primitive/text-input/text-input';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './password-input.module.css';

type PasswordInputProps = Omit<TextInputProps, 'type' | 'adornment' | 'placeholder'>;

export function PasswordInput({ classNames, ...props }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextInput
      maxLength={PASSWORD_MAX_LENGTH}
      {...props}
      type={isVisible ? 'text' : 'password'}
      classNames={{
        ...classNames,
        field: generateClassNames(classNames?.field, styles.field),
        input: generateClassNames(classNames?.input, styles.input, !isVisible && styles.masked),
      }}
      adornment={
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setIsVisible((visible) => !visible)}
          aria-pressed={isVisible}
          aria-label={isVisible ? 'Hide password' : 'Show password'}
        >
          {isVisible ? <FiEyeOff aria-hidden /> : <FiEye aria-hidden />}
        </button>
      }
    />
  );
}
