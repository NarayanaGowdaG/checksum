import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Header } from './components/Header';
import { ControlPanel } from './components/ControlPanel';
import { BottomControlBar } from './components/BottomControlBar';
import { SenderSection } from './components/SenderSection';
import { TransmissionView } from './components/TransmissionView';
import { ReceiverSection } from './components/ReceiverSection';
import { EducationalModal } from './components/EducationalModal';
import {
  generateRandomBinary,
  computeSenderAddition,
  computeReceiverAddition,
} from './utils/checksum';

export default function App() {
  const [numFrames, setNumFrames] = useState<number>(4);
  const [numBits, setNumBits] = useState<number>(8);

  const [originalFrames, setOriginalFrames] = useState<string[]>([]);
  const [receivedFrames, setReceivedFrames] = useState<string[]>([]);
  const [receivedChecksum, setReceivedChecksum] = useState<string>('');
  const [corruptedBitInfo, setCorruptedBitInfo] = useState<{
    frameIndex: number;
    bitIndex: number;
    originalValue: string;
    newValue: string;
  } | null>(null);

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1800);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

  const checksumStep = numFrames + 1;
  const transmissionStep = numFrames + 2;
  const receiverStartStep = numFrames + 3;
  const totalSteps = 2 * numFrames + 3;

  const startSimulation = useCallback(
    (framesCount = numFrames, bitsCount = numBits) => {
      const generated: string[] = [];
      for (let i = 0; i < framesCount; i++) {
        generated.push(generateRandomBinary(bitsCount));
      }
      setOriginalFrames(generated);
      setReceivedFrames([...generated]);

      const senderResult = computeSenderAddition(generated);
      setReceivedChecksum(senderResult.checksum);
      setCorruptedBitInfo(null);
      setCurrentStep(1);
      setIsPlaying(false);

      setTimeout(() => {
        const el = document.getElementById('step-1-bits-entry');
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    },
    [numFrames, numBits]
  );

  useEffect(() => {
    startSimulation(numFrames, numBits);
  }, []);

  const senderData = useMemo(() => {
    if (originalFrames.length === 0) {
      return { steps: [], finalSum: '', checksum: '' };
    }
    return computeSenderAddition(originalFrames);
  }, [originalFrames]);

  const receiverData = useMemo(() => {
    if (receivedFrames.length === 0 || !receivedChecksum) {
      return {
        steps: [],
        finalSum: '',
        isErrorDetected: false,
        isAllOnes: false,
      };
    }
    return computeReceiverAddition(receivedFrames, receivedChecksum);
  }, [receivedFrames, receivedChecksum]);

  const handleUpdateFrame = useCallback(
    (frameIndex: number, newBits: string) => {
      setOriginalFrames((prev) => {
        const next = [...prev];
        next[frameIndex] = newBits;
        return next;
      });

      setReceivedFrames((prev) => {
        const next = [...prev];
        if (!corruptedBitInfo || corruptedBitInfo.frameIndex !== frameIndex) {
          next[frameIndex] = newBits;
        }
        return next;
      });
    },
    [corruptedBitInfo]
  );

  useEffect(() => {
    if (senderData.checksum && (!corruptedBitInfo || corruptedBitInfo.frameIndex !== -1)) {
      setReceivedChecksum(senderData.checksum);
    }
  }, [senderData.checksum, corruptedBitInfo]);

  const handleRandomizeFrame = useCallback(
    (frameIndex: number) => {
      const randomBits = generateRandomBinary(numBits);
      handleUpdateFrame(frameIndex, randomBits);
    },
    [numBits, handleUpdateFrame]
  );

  const handleRandomizeAll = useCallback(() => {
    const generated: string[] = [];
    for (let i = 0; i < numFrames; i++) {
      generated.push(generateRandomBinary(numBits));
    }
    setOriginalFrames(generated);
    setReceivedFrames([...generated]);
    const senderResult = computeSenderAddition(generated);
    setReceivedChecksum(senderResult.checksum);
    setCorruptedBitInfo(null);
  }, [numFrames, numBits]);

  const scrollToStepElement = useCallback(
    (step: number) => {
      let targetId = '';
      if (step === 1) {
        targetId = 'step-1-bits-entry';
      } else if (step >= 2 && step <= numFrames) {
        targetId = 'step-2-addition';
      } else if (step === checksumStep) {
        targetId = 'step-sender-checksum';
      } else if (step === transmissionStep) {
        targetId = 'step-transmission-channel';
      } else if (step >= receiverStartStep && step < totalSteps) {
        targetId = 'step-receiver-addition';
      } else {
        targetId = 'step-receiver-verdict';
      }

      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    },
    [numFrames, checksumStep, transmissionStep, receiverStartStep, totalSteps]
  );

  useEffect(() => {
    scrollToStepElement(currentStep);
  }, [currentStep, scrollToStepElement]);

  const handleFlipRandomBit = () => {
    if (originalFrames.length === 0) return;

    const totalSlots = numFrames + 1;
    const randomSlot = Math.floor(Math.random() * totalSlots);
    const targetFrameIndex = randomSlot === numFrames ? -1 : randomSlot;
    const targetBitIndex = Math.floor(Math.random() * numBits);

    if (targetFrameIndex === -1) {
      const currentBits = receivedChecksum || senderData.checksum;
      const originalVal = currentBits[targetBitIndex];
      const newVal = originalVal === '1' ? '0' : '1';
      const updatedBits =
        currentBits.substring(0, targetBitIndex) +
        newVal +
        currentBits.substring(targetBitIndex + 1);

      setReceivedChecksum(updatedBits);
      setCorruptedBitInfo({
        frameIndex: -1,
        bitIndex: targetBitIndex,
        originalValue: originalVal,
        newValue: newVal,
      });
    } else {
      const currentBits = receivedFrames[targetFrameIndex];
      const originalVal = currentBits[targetBitIndex];
      const newVal = originalVal === '1' ? '0' : '1';
      const updatedBits =
        currentBits.substring(0, targetBitIndex) +
        newVal +
        currentBits.substring(targetBitIndex + 1);

      const nextFrames = [...receivedFrames];
      nextFrames[targetFrameIndex] = updatedBits;
      setReceivedFrames(nextFrames);
      setCorruptedBitInfo({
        frameIndex: targetFrameIndex,
        bitIndex: targetBitIndex,
        originalValue: originalVal,
        newValue: newVal,
      });
    }
  };

  const handleToggleSpecificBit = (frameIndex: number, bitIndex: number) => {
    if (frameIndex === -1) {
      const currentBits = receivedChecksum;
      const originalVal = currentBits[bitIndex];
      const newVal = originalVal === '1' ? '0' : '1';
      const updatedBits =
        currentBits.substring(0, bitIndex) +
        newVal +
        currentBits.substring(bitIndex + 1);
      setReceivedChecksum(updatedBits);

      if (updatedBits === senderData.checksum) {
        setCorruptedBitInfo(null);
      } else {
        setCorruptedBitInfo({
          frameIndex: -1,
          bitIndex,
          originalValue: originalVal,
          newValue: newVal,
        });
      }
    } else {
      const currentBits = receivedFrames[frameIndex];
      const originalVal = currentBits[bitIndex];
      const newVal = originalVal === '1' ? '0' : '1';
      const updatedBits =
        currentBits.substring(0, bitIndex) +
        newVal +
        currentBits.substring(bitIndex + 1);

      const nextFrames = [...receivedFrames];
      nextFrames[frameIndex] = updatedBits;
      setReceivedFrames(nextFrames);

      const isClean =
        nextFrames.every((f, idx) => f === originalFrames[idx]) &&
        receivedChecksum === senderData.checksum;

      if (isClean) {
        setCorruptedBitInfo(null);
      } else {
        setCorruptedBitInfo({
          frameIndex,
          bitIndex,
          originalValue: originalVal,
          newValue: newVal,
        });
      }
    }
  };

  const handleResetError = () => {
    setReceivedFrames([...originalFrames]);
    setReceivedChecksum(senderData.checksum);
    setCorruptedBitInfo(null);
  };

  const handleNextStep = () => {
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleGoToStep = (stepNumber: number) => {
    setCurrentStep(Math.max(1, Math.min(stepNumber, totalSteps)));
  };

  const handleGoToBitsEntry = () => {
    setCurrentStep(1);
    const el = document.getElementById('step-1-bits-entry');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const input = el.querySelector('input');
      input?.focus();
    }
  };

  const handleReset = () => {
    setCurrentStep(1);
    setIsPlaying(false);
    handleResetError();
    setTimeout(() => {
      scrollToStepElement(1);
    }, 50);
  };

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= totalSteps) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, totalSteps, playbackSpeed]);

  const currentPhaseName = useMemo(() => {
    if (currentStep === 1) {
      return 'Step 1: Bits Entry – Select frame size & enter binary bits';
    }
    if (currentStep === 2) {
      return 'Step 2: Addition – Total Sum of Frame 1 and Frame 2 (S-Add 1)';
    }
    if (currentStep > 2 && currentStep <= numFrames) {
      const addIdx = currentStep - 1;
      return `Step ${currentStep}: Addition – Adding intermediate sum with Frame ${addIdx + 1} (S-Add ${addIdx})`;
    }
    if (currentStep === checksumStep) {
      return `Step ${currentStep}: Calculated Checksum – 1's complement inversion of total sum`;
    }
    if (currentStep === transmissionStep) {
      return `Step ${currentStep}: Transmission – Channel Transit & Noise Injection`;
    }
    if (currentStep < totalSteps) {
      const rIdx = currentStep - (numFrames + 2);
      return `Step ${currentStep}: Receiver Addition Step ${rIdx} of ${numFrames} (R-Add ${rIdx})`;
    }
    return `Step ${currentStep}: Receiver Verdict – Total Sum All-1s Check`;
  }, [currentStep, numFrames, checksumStep, transmissionStep, totalSteps]);

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans selection:bg-blue-500/30 selection:text-blue-200">
      <Header onOpenGuide={() => setIsGuideOpen(true)} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8 pb-36">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Checksum-Based Error Detection Simulator
          </h1>
          <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
            Simulate end-to-end data transmission using 1&apos;s complement checksum. Enter custom binary bits or generate random frames, watch 1&apos;s complement additions with end-around carries, simulate transmission noise, and verify data integrity on the receiver.
          </p>
        </div>

        <ControlPanel
          numFrames={numFrames}
          onNumFramesChange={(val) => {
            setNumFrames(val);
            startSimulation(val, numBits);
          }}
          numBits={numBits}
          onNumBitsChange={(val) => {
            setNumBits(val);
            startSimulation(numFrames, val);
          }}
        />

        <SenderSection
          frames={originalFrames}
          steps={senderData.steps}
          finalSum={senderData.finalSum}
          checksum={senderData.checksum}
          currentStep={currentStep}
          numBits={numBits}
          isActive={currentStep <= checksumStep}
          onUpdateFrame={handleUpdateFrame}
          onRandomizeFrame={handleRandomizeFrame}
          onRandomizeAll={handleRandomizeAll}
        />

        <TransmissionView
          originalFrames={originalFrames}
          checksum={senderData.checksum}
          receivedFrames={receivedFrames}
          receivedChecksum={receivedChecksum}
          corruptedBitInfo={corruptedBitInfo}
          onFlipRandomBit={handleFlipRandomBit}
          onToggleSpecificBit={handleToggleSpecificBit}
          onResetError={handleResetError}
          isTransmitting={isPlaying}
          isTransmissionStep={currentStep === transmissionStep}
          hasReachedTransmission={currentStep >= transmissionStep}
          isActive={currentStep === transmissionStep}
        />

        <ReceiverSection
          receivedFrames={receivedFrames}
          receivedChecksum={receivedChecksum}
          steps={receiverData.steps}
          finalSum={receiverData.finalSum}
          isErrorDetected={receiverData.isErrorDetected}
          corruptedBitInfo={corruptedBitInfo}
          onToggleSpecificBit={handleToggleSpecificBit}
          currentStep={currentStep}
          receiverStartStep={receiverStartStep}
          totalSteps={totalSteps}
          isActive={currentStep >= receiverStartStep}
        />
      </main>

      <BottomControlBar
        currentStep={currentStep}
        totalSteps={totalSteps}
        onNextStep={handleNextStep}
        onPrevStep={handlePrevStep}
        onReset={handleReset}
        onGoToStep={handleGoToStep}
        onGoToBitsEntry={handleGoToBitsEntry}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        currentPhaseName={currentPhaseName}
        playbackSpeed={playbackSpeed}
        onChangeSpeed={(speed) => setPlaybackSpeed(speed)}
        numFrames={numFrames}
      />

      <EducationalModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}