import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Html5Qrcode,
  Html5QrcodeSupportedFormats,
  type CameraDevice,
} from 'html5-qrcode';

interface TorchCapabilities extends MediaTrackCapabilities {
  torch?: boolean;
}

interface TorchConstraintSet extends MediaTrackConstraintSet {
  torch?: boolean;
}

interface UseBarcodeScannerOptions {
  elementId: string;
  onScanSuccess: (decodedText: string) => void;
  onError: (message: string) => void;
  onWarning: (message: string) => void;
}

const SCANNER_CONFIG = {
  fps: 12,
  qrbox: { width: 260, height: 150 },
  aspectRatio: 1.333334,
};

const SUPPORTED_FORMATS = [
  Html5QrcodeSupportedFormats.EAN_13,
  Html5QrcodeSupportedFormats.EAN_8,
  Html5QrcodeSupportedFormats.UPC_A,
  Html5QrcodeSupportedFormats.UPC_E,
];

export function useBarcodeScanner({
  elementId,
  onScanSuccess,
  onError,
  onWarning,
}: UseBarcodeScannerOptions) {
  const [isScanning, setIsScanning] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isTorchOn, setIsTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [activeCameraIndex, setActiveCameraIndex] = useState(0);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isScanningRef = useRef(false);
  const isTorchOnRef = useRef(false);

  const onScanSuccessRef = useRef(onScanSuccess);
  const onErrorRef = useRef(onError);
  const onWarningRef = useRef(onWarning);

  useEffect(() => {
    onScanSuccessRef.current = onScanSuccess;
    onErrorRef.current = onError;
    onWarningRef.current = onWarning;
  }, [onScanSuccess, onError, onWarning]);

  const ensureScannerInstance = useCallback(() => {
    if (!scannerRef.current) {
      scannerRef.current = new Html5Qrcode(elementId, {
        formatsToSupport: SUPPORTED_FORMATS,
        verbose: false,
      });
    }
    return scannerRef.current;
  }, [elementId]);

  const checkTorchSupport = useCallback((scanner: Html5Qrcode) => {
    try {
      const capabilities = scanner.getRunningTrackCapabilities() as TorchCapabilities;
      setTorchSupported(Boolean(capabilities && capabilities.torch));
    } catch {
      setTorchSupported(false);
    }
  }, []);

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current;
    if (!scanner || !isScanningRef.current) return;

    try {
      if (isTorchOnRef.current) {
        const offConstraint: TorchConstraintSet = { torch: false };
        await scanner
          .applyVideoConstraints({
            advanced: [offConstraint],
          })
          .catch(() => {});
      }
      await scanner.stop();
    } catch {
      // Ignore stop errors if stream already ended
    } finally {
      isScanningRef.current = false;
      isTorchOnRef.current = false;
      setIsScanning(false);
      setIsTorchOn(false);
      setTorchSupported(false);
    }
  }, []);

  const startScanner = useCallback(
    async (preferredCameraId?: string) => {
      if (isScanningRef.current) return;
      setIsStarting(true);

      try {
        const scanner = ensureScannerInstance();
        const handleDecode = (decodedText: string) => {
          onScanSuccessRef.current(decodedText);
        };
        const ignoreFrameMiss = () => {};

        let availableCameras: CameraDevice[] = [];
        try {
          availableCameras = await Html5Qrcode.getCameras();
          setCameras(availableCameras);
        } catch {
          // Camera enumeration may require permission first
        }

        let started = false;
        if (preferredCameraId) {
          await scanner.start(
            preferredCameraId,
            SCANNER_CONFIG,
            handleDecode,
            ignoreFrameMiss
          );
          started = true;
          const idx = availableCameras.findIndex((c) => c.id === preferredCameraId);
          if (idx >= 0) setActiveCameraIndex(idx);
        } else {
          try {
            await scanner.start(
              { facingMode: 'environment' },
              SCANNER_CONFIG,
              handleDecode,
              ignoreFrameMiss
            );
            started = true;
          } catch {
            // Desktop webcams often reject facingMode: 'environment'; fall back to first camera ID
            if (availableCameras.length === 0) {
              availableCameras = await Html5Qrcode.getCameras();
              setCameras(availableCameras);
            }
            if (availableCameras.length > 0) {
              await scanner.start(
                availableCameras[0].id,
                SCANNER_CONFIG,
                handleDecode,
                ignoreFrameMiss
              );
              setActiveCameraIndex(0);
              started = true;
            }
          }
        }

        if (!started) {
          throw new Error('No accessible camera device found.');
        }

        // Refresh camera list after permission is granted if it was empty
        if (availableCameras.length === 0) {
          try {
            const refreshed = await Html5Qrcode.getCameras();
            setCameras(refreshed);
          } catch {
            // Ignore
          }
        }

        isScanningRef.current = true;
        isTorchOnRef.current = false;
        setIsScanning(true);
        setIsTorchOn(false);
        checkTorchSupport(scanner);
      } catch {
        isScanningRef.current = false;
        setIsScanning(false);
        onErrorRef.current(
          'Unable to access camera. Please grant camera permissions or use manual barcode entry.'
        );
      } finally {
        setIsStarting(false);
      }
    },
    [checkTorchSupport, ensureScannerInstance]
  );

  const toggleTorch = useCallback(async () => {
    const scanner = scannerRef.current;
    if (!scanner || !isScanningRef.current) return;

    const next = !isTorchOnRef.current;
    try {
      const constraint: TorchConstraintSet = { torch: next };
      await scanner.applyVideoConstraints({
        advanced: [constraint],
      });
      isTorchOnRef.current = next;
      setIsTorchOn(next);
    } catch {
      onWarningRef.current('Flashlight is not supported on this camera lens.');
      setTorchSupported(false);
      isTorchOnRef.current = false;
      setIsTorchOn(false);
    }
  }, []);

  const switchCamera = useCallback(async () => {
    if (cameras.length < 2) return;
    const nextIndex = (activeCameraIndex + 1) % cameras.length;
    const nextCamera = cameras[nextIndex];
    await stopScanner();
    await startScanner(nextCamera.id);
  }, [activeCameraIndex, cameras, startScanner, stopScanner]);

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;
      if (scanner && isScanningRef.current) {
        isScanningRef.current = false;
        void scanner.stop().catch(() => {});
      }
    };
  }, []);

  return {
    isScanning,
    isStarting,
    isTorchOn,
    torchSupported,
    camerasCount: cameras.length,
    startScanner,
    stopScanner,
    toggleTorch,
    switchCamera,
  };
}
