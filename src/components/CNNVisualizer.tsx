import React, { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Eye, TrendingUp, Target } from 'lucide-react'
import { ProteinSequence, KernelConfig, ActivationMap } from '../types'

interface CNNVisualizerProps {
  sequence: ProteinSequence
  kernelConfig: KernelConfig
  activationMap: ActivationMap
  currentStep: number
  selectedKernel: number
  isAnimating: boolean
  onStepChange: (step: number) => void
}

const CNNVisualizer: React.FC<CNNVisualizerProps> = ({
  sequence,
  kernelConfig,
  activationMap,
  currentStep,
  selectedKernel,
  isAnimating,
  onStepChange
}) => {
  const animationRef = useRef<NodeJS.Timeout>()

  // Auto-play animation
  useEffect(() => {
    if (isAnimating && currentStep < activationMap.positions.length - 1) {
      animationRef.current = setTimeout(() => {
        onStepChange(currentStep + 1)
      }, 1000) // 1 second delay
    }
    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current)
      }
    }
  }, [isAnimating, currentStep, activationMap.positions.length, onStepChange])

  const currentPosition = activationMap.positions[currentStep]
  const maxActivation = activationMap.maxActivation

  const getActivationClass = (activation: number) => {
    const normalized = activation / maxActivation
    if (normalized > 0.7) return 'activation-high'
    if (normalized > 0.4) return 'activation-medium'
    return 'activation-low'
  }

  const getAminoAcidColor = (aa: string) => {
    return `bg-amino-${aa}`
  }

  return (
    <div className="space-y-6">
      {/* Sequence Display with Kernel Overlay */}
      <div className="card">
        <div className="flex items-center mb-4">
          <Eye className="w-5 h-5 text-gray-500 mr-2" />
          <h3 className="text-lg font-medium text-gray-800">Sequence Scanner</h3>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          {/* Sequence Display with Horizontal Scroll */}
          <div className="overflow-x-auto pb-2">
            <div className="flex items-center space-x-1 mb-4 min-w-max">
              {sequence.sequence.split('').map((aa, index) => {
                const isInKernel = index >= currentPosition.position && 
                                  index < currentPosition.position + kernelConfig.width
                const isCurrentPosition = index === currentPosition.position
                
                return (
                  <motion.div
                    key={index}
                    className={`amino-acid ${getAminoAcidColor(aa)} ${
                      isInKernel ? 'kernel-highlight' : ''
                    } ${isCurrentPosition ? 'ring-2 ring-yellow-400' : ''}`}
                    initial={{ scale: 1 }}
                    animate={isCurrentPosition ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ duration: 0.5, repeat: isAnimating ? Infinity : 0 }}
                  >
                    {aa}
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Kernel Position Indicator */}
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Position: {currentPosition.position + 1}</span>
            <span>Subsequence: {currentPosition.subsequence}</span>
            <span>Kernel {selectedKernel + 1} Activation: {currentPosition.activations[selectedKernel].toFixed(3)}</span>
          </div>
        </div>
      </div>

      {/* Activation Plot */}
      <div className="card">
        <div className="flex items-center mb-4">
          <TrendingUp className="w-5 h-5 text-gray-500 mr-2" />
          <h3 className="text-lg font-medium text-gray-800">Activation Plot</h3>
        </div>

        <div className="space-y-4">
          {/* Kernel-specific activation */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              Kernel {selectedKernel + 1} Activations
            </h4>
            {/* Fixed height container with horizontal scroll */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="overflow-x-auto">
                <div className="flex items-end space-x-1 h-32 min-w-max">
                  {activationMap.positions.map((pos, index) => {
                    const activation = pos.activations[selectedKernel]
                    const height = (activation / maxActivation) * 100
                    const isCurrent = index === currentStep
                    
                    return (
                      <motion.div
                        key={index}
                        className={`w-4 bg-primary-500 rounded-t transition-all duration-300 ${
                          isCurrent ? 'ring-2 ring-yellow-400' : ''
                        }`}
                        style={{ height: `${Math.max(height, 2)}%` }}
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max(height, 2)}%` }}
                        whileHover={{ scale: 1.05 }}
                      >
                        <div className="text-xs text-white text-center mt-1 opacity-0 hover:opacity-100 transition-opacity">
                          {activation.toFixed(2)}
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* All kernels activation */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">All Kernels</h4>
            <div className="grid grid-cols-1 gap-2">
              {Array.from({ length: kernelConfig.numKernels }, (_, kernelId) => (
                <div key={kernelId} className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    kernelId === selectedKernel ? 'bg-primary-500' : 'bg-gray-300'
                  }`} />
                  <span className="text-sm text-gray-600">Kernel {kernelId + 1}</span>
                  <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-primary-400"
                      initial={{ width: 0 }}
                      animate={{ 
                        width: `${(currentPosition.activations[kernelId] / maxActivation) * 100}%` 
                      }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 w-12 text-right">
                    {currentPosition.activations[kernelId].toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Kernel Details */}
      <div className="card">
        <div className="flex items-center mb-4">
          <Target className="w-5 h-5 text-gray-500 mr-2" />
          <h3 className="text-lg font-medium text-gray-800">Kernel Details</h3>
        </div>

        <div className="space-y-4">
          {/* Kernel Weights */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Kernel {selectedKernel + 1} Weights</h4>
            <div className="flex flex-wrap gap-2">
              {kernelConfig.weights[selectedKernel].map((weight, index) => (
                <div key={index} className="text-center">
                  <div className={`w-8 h-8 rounded border-2 flex items-center justify-center text-xs font-bold ${
                    index < currentPosition.subsequence.length ? 'border-primary-500 bg-primary-50' : 'border-gray-300'
                  }`}>
                    {index < currentPosition.subsequence.length ? currentPosition.subsequence[index] : '-'}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{weight.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Current Match Info */}
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-sm text-gray-700">
              <div><strong>Current Position:</strong> {currentPosition.position + 1}</div>
              <div><strong>Subsequence:</strong> {currentPosition.subsequence}</div>
              <div><strong>Activation:</strong> {currentPosition.activations[selectedKernel].toFixed(3)}</div>
              <div><strong>Matched Motifs:</strong> {currentPosition.matchedMotifs.length}</div>
            </div>
          </div>

          {/* Matched Motifs */}
          {currentPosition.matchedMotifs.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Matched Motifs</h4>
              <div className="space-y-2">
                {currentPosition.matchedMotifs.map((motif, index) => (
                  <div key={index} className="bg-green-50 border border-green-200 rounded p-2">
                    <div className="text-sm font-medium text-green-800">{motif.name}</div>
                    <div className="text-xs text-green-600">{motif.sequence}</div>
                    <div className="text-xs text-green-500">Confidence: {(motif.confidence * 100).toFixed(1)}%</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CNNVisualizer

