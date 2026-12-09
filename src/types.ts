export interface AdditionStep {
  id: number;
  label: string;
  operand1Name: string;
  operand1Bits: string;
  operand2Name: string;
  operand2Bits: string;
  columnCarries: number[];
  rawSumBits: string;
  carryOut: number;
  finalSumBits: string;
  description: string;
}

export interface SimulationState {
  numFrames: number;
  numBits: number;
  originalFrames: string[];
  senderSteps: AdditionStep[];
  senderFinalSum: string;
  checksum: string;
  receivedFrames: string[];
  receivedChecksum: string;
  corruptedBitInfo: {
    frameIndex: number;
    bitIndex: number;
    originalValue: string;
    newValue: string;
  } | null;
  receiverSteps: AdditionStep[];
  receiverFinalSum: string;
  isAllOnes: boolean;
  isErrorDetected: boolean;
  currentStepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  playbackSpeed: number;
}

export type SimulationPhase = 'sender' | 'transmission' | 'receiver' | 'result';