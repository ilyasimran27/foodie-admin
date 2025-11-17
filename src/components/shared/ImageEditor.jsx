// src/components/shared/ImageEditor.jsx
import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import {
  Crop,
  Type,
  Filter,
  RotateCw,
  Download,
  X,
  Sliders,
  Palette,
  Contrast,
  Sun,
  Zap,
  AlertCircle,
} from "lucide-react";

const ImageEditor = ({ image, onSave, onClose }) => {
  const [activeTab, setActiveTab] = useState("crop");
  const [crop, setCrop] = useState({ unit: "%", width: 100, height: 100 });
  const [completedCrop, setCompletedCrop] = useState(null);
  const [imageFilters, setImageFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    hue: 0,
    blur: 0,
    sepia: 0,
  });
  const [textOverlay, setTextOverlay] = useState({
    text: "",
    fontSize: 24,
    color: "#ffffff",
    position: { x: 50, y: 50 },
    fontFamily: "Arial",
  });
  const [rotation, setRotation] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [corsError, setCorsError] = useState(false);
  const [processing, setProcessing] = useState(false);
  const imgRef = useRef(null);
  const previewCanvasRef = useRef(null);

  useEffect(() => {
    if (image) {
      const img = new Image();
      img.crossOrigin = "Anonymous";

      img.onload = () => {
        setImageLoaded(true);
        setCorsError(false);
      };

      img.onerror = () => {
        setCorsError(true);
        setImageLoaded(false);
      };

      const timestamp = new Date().getTime();
      const imageUrl = image.includes("?")
        ? `${image}&t=${timestamp}`
        : `${image}?t=${timestamp}`;

      img.src = imageUrl;
    }
  }, [image]);

  const getFilterStyle = () => {
    return {
      filter: `
        brightness(${imageFilters.brightness}%)
        contrast(${imageFilters.contrast}%)
        saturate(${imageFilters.saturation}%)
        hue-rotate(${imageFilters.hue}deg)
        blur(${imageFilters.blur}px)
        sepia(${imageFilters.sepia}%)
      `,
      transform: `rotate(${rotation}deg)`,
    };
  };

  const createCleanImage = useCallback(() => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";

      img.onload = () => resolve(img);
      img.onerror = reject;

      const timestamp = new Date().getTime();
      const imageUrl = image.includes("?")
        ? `${image}&t=${timestamp}`
        : `${image}?t=${timestamp}`;
      img.src = imageUrl;
    });
  }, [image]);

  const generateImage = useCallback(async () => {
    setProcessing(true);
    try {
      const canvas = previewCanvasRef.current;
      if (!canvas) {
        throw new Error("Canvas not available");
      }

      const img = await createCleanImage();

      if (!completedCrop) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");

        ctx.filter = `
          brightness(${imageFilters.brightness}%)
          contrast(${imageFilters.contrast}%)
          saturate(${imageFilters.saturation}%)
          hue-rotate(${imageFilters.hue}deg)
          blur(${imageFilters.blur}px)
          sepia(${imageFilters.sepia}%)
        `;

        ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight);
      } else {
        const scaleX =
          img.naturalWidth / (imgRef.current?.width || img.naturalWidth);
        const scaleY =
          img.naturalHeight / (imgRef.current?.height || img.naturalHeight);
        const ctx = canvas.getContext("2d");

        const cropWidth = Math.round(completedCrop.width * scaleX);
        const cropHeight = Math.round(completedCrop.height * scaleY);
        const cropX = Math.round(completedCrop.x * scaleX);
        const cropY = Math.round(completedCrop.y * scaleY);

        canvas.width = cropWidth;
        canvas.height = cropHeight;

        ctx.filter = `
          brightness(${imageFilters.brightness}%)
          contrast(${imageFilters.contrast}%)
          saturate(${imageFilters.saturation}%)
          hue-rotate(${imageFilters.hue}deg)
          blur(${imageFilters.blur}px)
          sepia(${imageFilters.sepia}%)
        `;

        ctx.drawImage(
          img,
          cropX,
          cropY,
          cropWidth,
          cropHeight,
          0,
          0,
          cropWidth,
          cropHeight
        );
      }

      if (textOverlay.text.trim()) {
        const ctx = canvas.getContext("2d");
        ctx.filter = "none";
        ctx.font = `bold ${textOverlay.fontSize}px ${textOverlay.fontFamily}`;
        ctx.fillStyle = textOverlay.color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        const xPos = completedCrop
          ? completedCrop.width * (textOverlay.position.x / 100)
          : canvas.width * (textOverlay.position.x / 100);
        const yPos = completedCrop
          ? completedCrop.height * (textOverlay.position.y / 100)
          : canvas.height * (textOverlay.position.y / 100);

        ctx.fillText(textOverlay.text, xPos, yPos);

        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      }

      return new Promise((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", 0.9);
      });
    } catch (error) {
      console.error("Error generating image:", error);
      throw new Error(
        "Unable to process image due to security restrictions. Please try uploading the image file instead."
      );
    } finally {
      setProcessing(false);
    }
  }, [completedCrop, imageFilters, textOverlay, createCleanImage]);

  const handleSave = async () => {
    try {
      const blob = await generateImage();
      onSave(blob);
    } catch (error) {
      console.error("Error generating image:", error);
      alert(error.message);
    }
  };

  const resetFilters = () => {
    setImageFilters({
      brightness: 100,
      contrast: 100,
      saturation: 100,
      hue: 0,
      blur: 0,
      sepia: 0,
    });
    setRotation(0);
  };

  const resetText = () => {
    setTextOverlay({
      text: "",
      fontSize: 24,
      color: "#ffffff",
      position: { x: 50, y: 50 },
      fontFamily: "Arial",
    });
  };

  const presetFilters = {
    normal: {
      brightness: 100,
      contrast: 100,
      saturation: 100,
      hue: 0,
      blur: 0,
      sepia: 0,
    },
    vintage: {
      brightness: 90,
      contrast: 110,
      saturation: 80,
      hue: 0,
      blur: 0.5,
      sepia: 40,
    },
    cool: {
      brightness: 110,
      contrast: 100,
      saturation: 120,
      hue: 180,
      blur: 0,
      sepia: 0,
    },
    warm: {
      brightness: 105,
      contrast: 95,
      saturation: 110,
      hue: 30,
      blur: 0,
      sepia: 20,
    },
    bw: {
      brightness: 100,
      contrast: 120,
      saturation: 0,
      hue: 0,
      blur: 0,
      sepia: 0,
    },
    dramatic: {
      brightness: 80,
      contrast: 130,
      saturation: 90,
      hue: 0,
      blur: 0,
      sepia: 10,
    },
  };

  const fontFamilies = [
    "Arial",
    "Helvetica",
    "Georgia",
    "Times New Roman",
    "Verdana",
    "Courier New",
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Edit Image</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {corsError && (
          <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center space-x-2 text-red-700">
              <AlertCircle className="w-5 h-5" />
              <div>
                <p className="text-sm font-medium">Image Editing Restricted</p>
                <p className="text-sm mt-1">
                  This image cannot be edited due to security restrictions.
                  Please upload the image file instead of using a URL.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden">
          <div className="w-80 border-r border-gray-200 bg-gray-50 p-4 overflow-y-auto">
            <div className="flex space-x-1 mb-6">
              {[
                { id: "crop", label: "Crop", icon: Crop },
                { id: "filters", label: "Filters", icon: Filter },
                { id: "text", label: "Text", icon: Type },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  disabled={corsError}
                  className={`flex-1 flex flex-col items-center p-3 rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? "bg-white shadow-sm border border-gray-200 text-blue-600"
                      : "hover:bg-white/50 text-gray-600"
                  } ${corsError ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <tab.icon className="w-5 h-5 mb-1" />
                  <span className="text-xs font-medium">{tab.label}</span>
                </button>
              ))}
            </div>

            {activeTab === "crop" && (
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900">Crop & Rotate</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      ratio: "Free",
                      value: { unit: "%", width: 100, height: 100 },
                    },
                    {
                      ratio: "1:1",
                      value: { unit: "%", width: 100, height: 100, aspect: 1 },
                    },
                    {
                      ratio: "16:9",
                      value: {
                        unit: "%",
                        width: 100,
                        height: 56.25,
                        aspect: 16 / 9,
                      },
                    },
                    {
                      ratio: "4:3",
                      value: {
                        unit: "%",
                        width: 100,
                        height: 75,
                        aspect: 4 / 3,
                      },
                    },
                    {
                      ratio: "3:2",
                      value: {
                        unit: "%",
                        width: 100,
                        height: 66.67,
                        aspect: 3 / 2,
                      },
                    },
                    {
                      ratio: "9:16",
                      value: {
                        unit: "%",
                        width: 56.25,
                        height: 100,
                        aspect: 9 / 16,
                      },
                    },
                  ].map((item) => (
                    <button
                      key={item.ratio}
                      onClick={() => setCrop(item.value)}
                      disabled={corsError}
                      className={`p-2 border rounded-lg text-sm transition-colors ${
                        JSON.stringify(crop) === JSON.stringify(item.value)
                          ? "bg-blue-500 text-white border-blue-500"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100"
                      } ${corsError ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      {item.ratio}
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Rotation
                  </label>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setRotation((prev) => (prev - 90) % 360)}
                      disabled={corsError}
                      className="p-2 hover:bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed border border-gray-300"
                    >
                      <RotateCw className="w-4 h-4 transform rotate-180" />
                    </button>
                    <span className="text-sm w-12 text-center font-medium">
                      {((rotation % 360) + 360) % 360}°
                    </span>
                    <button
                      onClick={() => setRotation((prev) => (prev + 90) % 360)}
                      disabled={corsError}
                      className="p-2 hover:bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed border border-gray-300"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "filters" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Preset Filters
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(presetFilters).map(([key, filter]) => (
                      <button
                        key={key}
                        onClick={() => setImageFilters(filter)}
                        disabled={corsError}
                        className="p-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed capitalize transition-colors"
                      >
                        {key}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Adjustments</h3>
                  {[
                    {
                      key: "brightness",
                      label: "Brightness",
                      icon: Sun,
                      min: 0,
                      max: 200,
                    },
                    {
                      key: "contrast",
                      label: "Contrast",
                      icon: Contrast,
                      min: 0,
                      max: 200,
                    },
                    {
                      key: "saturation",
                      label: "Saturation",
                      icon: Palette,
                      min: 0,
                      max: 200,
                    },
                    {
                      key: "hue",
                      label: "Hue",
                      icon: Zap,
                      min: -180,
                      max: 180,
                    },
                    {
                      key: "blur",
                      label: "Blur",
                      icon: Sliders,
                      min: 0,
                      max: 10,
                      step: 0.1,
                    },
                    {
                      key: "sepia",
                      label: "Sepia",
                      icon: Filter,
                      min: 0,
                      max: 100,
                    },
                  ].map((adjustment) => (
                    <div key={adjustment.key} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700 flex items-center space-x-2">
                          <adjustment.icon className="w-4 h-4" />
                          <span>{adjustment.label}</span>
                        </label>
                        <span className="text-sm text-gray-500">
                          {imageFilters[adjustment.key]}
                          {adjustment.key === "hue"
                            ? "°"
                            : adjustment.key === "blur"
                            ? "px"
                            : "%"}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={adjustment.min}
                        max={adjustment.max}
                        step={adjustment.step || 1}
                        value={imageFilters[adjustment.key]}
                        onChange={(e) =>
                          setImageFilters((prev) => ({
                            ...prev,
                            [adjustment.key]: parseFloat(e.target.value),
                          }))
                        }
                        disabled={corsError}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed slider-thumb"
                      />
                    </div>
                  ))}
                </div>

                <button
                  onClick={resetFilters}
                  disabled={corsError}
                  className="w-full py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            )}

            {activeTab === "text" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-gray-900">Text Overlay</h3>
                  <button
                    onClick={resetText}
                    disabled={corsError}
                    className="text-xs text-blue-600 hover:text-blue-700 disabled:opacity-50"
                  >
                    Reset
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      Text
                    </label>
                    <input
                      type="text"
                      value={textOverlay.text}
                      onChange={(e) =>
                        setTextOverlay((prev) => ({
                          ...prev,
                          text: e.target.value,
                        }))
                      }
                      placeholder="Enter text..."
                      disabled={corsError}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      Font Family
                    </label>
                    <select
                      value={textOverlay.fontFamily}
                      onChange={(e) =>
                        setTextOverlay((prev) => ({
                          ...prev,
                          fontFamily: e.target.value,
                        }))
                      }
                      disabled={corsError}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-50"
                    >
                      {fontFamilies.map((font) => (
                        <option key={font} value={font}>
                          {font}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      Font Size: {textOverlay.fontSize}px
                    </label>
                    <input
                      type="range"
                      min="12"
                      max="72"
                      value={textOverlay.fontSize}
                      onChange={(e) =>
                        setTextOverlay((prev) => ({
                          ...prev,
                          fontSize: parseInt(e.target.value),
                        }))
                      }
                      disabled={corsError}
                      className="w-full disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      Color
                    </label>
                    <input
                      type="color"
                      value={textOverlay.color}
                      onChange={(e) =>
                        setTextOverlay((prev) => ({
                          ...prev,
                          color: e.target.value,
                        }))
                      }
                      disabled={corsError}
                      className="w-full h-10 rounded-lg border border-gray-300 disabled:opacity-50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">
                        Position X: {textOverlay.position.x}%
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={textOverlay.position.x}
                        onChange={(e) =>
                          setTextOverlay((prev) => ({
                            ...prev,
                            position: {
                              ...prev.position,
                              x: parseInt(e.target.value),
                            },
                          }))
                        }
                        disabled={corsError}
                        className="w-full disabled:opacity-50"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">
                        Position Y: {textOverlay.position.y}%
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={textOverlay.position.y}
                        onChange={(e) =>
                          setTextOverlay((prev) => ({
                            ...prev,
                            position: {
                              ...prev.position,
                              y: parseInt(e.target.value),
                            },
                          }))
                        }
                        disabled={corsError}
                        className="w-full disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-900">
            <div className="relative max-w-full max-h-full">
              {!imageLoaded && !corsError && (
                <div className="text-white text-center">
                  <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                  <p>Loading image...</p>
                </div>
              )}

              {corsError ? (
                <div className="text-white text-center max-w-md">
                  <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
                  <p className="text-lg font-semibold mb-2">
                    Image Editing Not Available
                  </p>
                  <p className="text-sm text-gray-300">
                    This image cannot be edited due to security restrictions.
                    Please upload the image file instead of using a URL.
                  </p>
                </div>
              ) : activeTab === "crop" && imageLoaded ? (
                <ReactCrop
                  crop={crop}
                  onChange={(newCrop) => setCrop(newCrop)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={crop.aspect}
                  ruleOfThirds
                  className="max-w-full max-h-[60vh]"
                >
                  <img
                    ref={imgRef}
                    src={image}
                    alt="Edit"
                    style={getFilterStyle()}
                    onLoad={() => {
                      if (imgRef.current) {
                        setCrop({
                          unit: "%",
                          width: 100,
                          height: 100,
                        });
                        setImageLoaded(true);
                      }
                    }}
                    onError={() => setCorsError(true)}
                    crossOrigin="anonymous"
                    className="max-w-full max-h-[60vh] object-contain"
                  />
                </ReactCrop>
              ) : imageLoaded ? (
                <img
                  src={image}
                  alt="Edit"
                  style={getFilterStyle()}
                  onLoad={() => setImageLoaded(true)}
                  onError={() => setCorsError(true)}
                  crossOrigin="anonymous"
                  className="max-w-full max-h-[60vh] object-contain"
                />
              ) : null}
            </div>

            <canvas ref={previewCanvasRef} style={{ display: "none" }} />
          </div>
        </div>

        <div className="flex justify-between items-center p-6 border-t border-gray-200 bg-white rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={corsError || processing}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {processing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Save Image</span>
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ImageEditor;
