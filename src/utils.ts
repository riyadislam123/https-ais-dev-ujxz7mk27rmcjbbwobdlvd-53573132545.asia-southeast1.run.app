/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CardNetwork, CARD_NETWORKS } from './types';

/**
 * Validates a card number using the Luhn algorithm.
 */
export function validateLuhn(number: string): boolean {
  const digits = number.replace(/\D/g, '').split('').map(Number);
  if (digits.length < 13) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = digits[i];

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Detects the card network based on the number prefix.
 */
export function detectNetwork(number: string): CardNetwork {
  const cleanNumber = number.replace(/\D/g, '');
  for (const info of CARD_NETWORKS) {
    if (info.prefixes.some(prefix => cleanNumber.startsWith(prefix))) {
      return info.network;
    }
  }
  return CardNetwork.UNKNOWN;
}

/**
 * Generates a valid credit card number for a given network.
 */
export function generateCardNumber(network: CardNetwork): string {
  const info = CARD_NETWORKS.find(n => n.network === network);
  if (!info) return '';

  const prefix = info.prefixes[Math.floor(Math.random() * info.prefixes.length)];
  const length = info.lengths[Math.floor(Math.random() * info.lengths.length)];
  
  let number = prefix;
  
  // Generate random digits up to length - 1
  while (number.length < length - 1) {
    number += Math.floor(Math.random() * 10).toString();
  }

  // Calculate check digit
  const digits = number.split('').map(Number);
  let sum = 0;
  // We are calculating the digit at the last position (index length-1)
  // So we start from the rightmost existing digit (index length-2)
  // and double every second digit starting from there.
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = digits[i];
    // If we consider the full number (including check digit), 
    // the check digit is at index length-1 (not doubled).
    // The digit at length-2 is doubled.
    // So if (digits.length - 1 - i) is even, it's the 1st, 3rd... from the right of the *existing* string.
    // In the final number, these will be at indices length-2, length-4... which ARE doubled.
    if ((digits.length - 1 - i) % 2 === 0) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  return number + checkDigit.toString();
}

/**
 * Formats a card number with spaces.
 */
export function formatCardNumber(number: string, network: CardNetwork): string {
  const clean = number.replace(/\D/g, '');
  if (network === CardNetwork.AMEX) {
    // 4-6-5 format for Amex
    const parts = [
      clean.substring(0, 4),
      clean.substring(4, 10),
      clean.substring(10, 15)
    ].filter(p => p.length > 0);
    return parts.join(' ');
  }
  
  // Default 4-4-4-4 format
  return clean.match(/.{1,4}/g)?.join(' ') || clean;
}
