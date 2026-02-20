/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum CardNetwork {
  VISA = 'Visa',
  MASTERCARD = 'Mastercard',
  AMEX = 'American Express',
  DISCOVER = 'Discover',
  JCB = 'JCB',
  DINERS = 'Diners Club',
  UNKNOWN = 'Unknown'
}

export interface CardInfo {
  network: CardNetwork;
  prefixes: string[];
  lengths: number[];
}

export const CARD_NETWORKS: CardInfo[] = [
  {
    network: CardNetwork.VISA,
    prefixes: ['4'],
    lengths: [13, 16],
  },
  {
    network: CardNetwork.MASTERCARD,
    prefixes: ['51', '52', '53', '54', '55', '2221', '2222', '2223', '2224', '2225', '2226', '2227', '2228', '2229', '223', '224', '225', '226', '227', '228', '229', '23', '24', '25', '26', '270', '271', '2720'],
    lengths: [16],
  },
  {
    network: CardNetwork.AMEX,
    prefixes: ['34', '37'],
    lengths: [15],
  },
  {
    network: CardNetwork.DISCOVER,
    prefixes: ['6011', '622126', '622925', '644', '645', '646', '647', '648', '649', '65'],
    lengths: [16],
  },
  {
    network: CardNetwork.JCB,
    prefixes: ['3528', '3529', '353', '354', '355', '356', '357', '358'],
    lengths: [16],
  },
  {
    network: CardNetwork.DINERS,
    prefixes: ['300', '301', '302', '303', '304', '305', '309', '36', '38', '39'],
    lengths: [14],
  },
];
