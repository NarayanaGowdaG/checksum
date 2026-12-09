import { AdditionStep } from '../types';

export function generateRandomBinary(numBits: number): string {
  let result = '';
  for (let i = 0; i < numBits; i++) {
    result += Math.random() < 0.5 ? '0' : '1';
  }
  return result;
}

export function cleanBinaryString(input: string, length: number): string {
  const binaryOnly = input.replace(/[^01]/g, '');
  if (binaryOnly.length >= length) {
    return binaryOnly.slice(0, length);
  }
  return binaryOnly.padEnd(length, '0');
}

export function isValidBinaryString(input: string, length: number): boolean {
  return new RegExp(`^[01]{${length}}$`).test(input);
}

export function invertBits(bits: string): string {
  return bits
    .split('')
    .map((b) => (b === '1' ? '0' : '1'))
    .join('');
}

export function addBinaryWithOnesComplement(
  op1: string,
  op2: string,
  op1Name: string,
  op2Name: string,
  stepId: number
): AdditionStep {
  const n = op1.length;
  const columnCarries: number[] = new Array(n).fill(0);
  const rawSumArr: string[] = new Array(n).fill('0');

  let carry = 0;
  for (let i = n - 1; i >= 0; i--) {
    const bit1 = parseInt(op1[i], 10);
    const bit2 = parseInt(op2[i], 10);
    columnCarries[i] = carry;

    const total = bit1 + bit2 + carry;
    rawSumArr[i] = (total % 2).toString();
    carry = Math.floor(total / 2);
  }

  const rawSumBits = rawSumArr.join('');
  const carryOut = carry;

  let finalSumBits = rawSumBits;
  let description = '';

  if (carryOut === 1) {
    let wrapCarry = 1;
    const finalArr = rawSumBits.split('');
    for (let i = n - 1; i >= 0; i--) {
      const bit = parseInt(finalArr[i], 10);
      const total = bit + wrapCarry;
      finalArr[i] = (total % 2).toString();
      wrapCarry = Math.floor(total / 2);
    }
    finalSumBits = finalArr.join('');
    if (stepId === 1) {
      description = `Binary addition of both frames yielded an overflow carry of 1. In 1's complement addition, the end-around carry is added back to the LSB, producing the Total Sum of both frames (${finalSumBits}).`;
    } else {
      description = `Binary addition yielded an overflow carry of 1. In 1's complement addition, the end-around carry is added back to the LSB, producing Total Sum (${finalSumBits}).`;
    }
  } else {
    if (stepId === 1) {
      description = `Binary addition completed without overflow carry. The Total Sum of both frames is ${finalSumBits}.`;
    } else {
      description = `Binary addition completed without overflow carry. The Total Sum is ${finalSumBits}.`;
    }
  }

  return {
    id: stepId,
    label: `Add ${op1Name} + ${op2Name}`,
    operand1Name: op1Name,
    operand1Bits: op1,
    operand2Name: op2Name,
    operand2Bits: op2,
    columnCarries,
    rawSumBits,
    carryOut,
    finalSumBits,
    description,
  };
}

export function computeSenderAddition(frames: string[]): {
  steps: AdditionStep[];
  finalSum: string;
  checksum: string;
} {
  const steps: AdditionStep[] = [];
  if (frames.length === 0) {
    return { steps: [], finalSum: '', checksum: '' };
  }

  if (frames.length === 1) {
    const finalSum = frames[0];
    const checksum = invertBits(finalSum);
    return { steps: [], finalSum, checksum };
  }

  let currentSum = frames[0];
  let currentLabel = 'Frame 1';

  for (let i = 1; i < frames.length; i++) {
    const nextFrame = frames[i];
    const nextLabel = `Frame ${i + 1}`;
    const step = addBinaryWithOnesComplement(
      currentSum,
      nextFrame,
      currentLabel,
      nextLabel,
      i
    );
    steps.push(step);
    currentSum = step.finalSumBits;
    currentLabel = `Sum (1..${i + 1})`;
  }

  const finalSum = currentSum;
  const checksum = invertBits(finalSum);

  return { steps, finalSum, checksum };
}

export function computeReceiverAddition(
  receivedFrames: string[],
  receivedChecksum: string
): {
  steps: AdditionStep[];
  finalSum: string;
  isErrorDetected: boolean;
  isAllOnes: boolean;
} {
  const allItems = [...receivedFrames, receivedChecksum];
  const allLabels = [
    ...receivedFrames.map((_, idx) => `Recv Frame ${idx + 1}`),
    'Recv Checksum',
  ];

  const steps: AdditionStep[] = [];
  let currentSum = allItems[0];
  let currentLabel = allLabels[0];

  for (let i = 1; i < allItems.length; i++) {
    const nextItem = allItems[i];
    const nextLabel = allLabels[i];
    const step = addBinaryWithOnesComplement(
      currentSum,
      nextItem,
      currentLabel,
      nextLabel,
      i
    );
    steps.push(step);
    currentSum = step.finalSumBits;
    currentLabel = `Recv Sum (1..${i + 1})`;
  }

  const finalSum = currentSum;
  const isAllOnes = !finalSum.includes('0') && finalSum.length > 0;
  const isErrorDetected = !isAllOnes;

  return {
    steps,
    finalSum,
    isErrorDetected,
    isAllOnes,
  };
}