# CNN Kernel Visualizer Tutorial: Understanding Embeddings, Kernels, and Features

## Table of Contents
1. [Introduction](#introduction)
2. [Amino Acid Embeddings](#amino-acid-embeddings)
3. [Amino Acid Similarity Matrix](#amino-acid-similarity-matrix)
4. [CNN Kernel Implementation](#cnn-kernel-implementation)
5. [Kernel-Specific Amino Acid Preferences](#kernel-specific-amino-acid-preferences)
6. [Motif Discovery and Matching](#motif-discovery-and-matching)
7. [Sequence Logo Generation](#sequence-logo-generation)
8. [Interactive Visualization](#interactive-visualization)
9. [Demo Sequences](#demo-sequences)
10. [Working Examples](#working-examples)
11. [FASTA File Parsing](#fasta-file-parsing)
12. [UI Layout and Design](#ui-layout-and-design)
13. [Troubleshooting Common Issues](#troubleshooting-common-issues)

## Introduction

This tutorial explains the implementation of a Convolutional Neural Network (CNN) for protein motif discovery. The system uses biological embeddings, specialized kernels, and interactive visualizations to help understand how CNNs can detect patterns in protein sequences.

## Amino Acid Embeddings

### One-Hot Encoding Implementation

The system represents each of the 20 standard amino acids as a 20-dimensional vector using one-hot encoding:

```typescript
// From: assignment1/src/utils/cnnUtils.ts (lines 3-22)
const aminoAcidEncoding: { [key: string]: number[] } = {
  'A': [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  'R': [0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  'N': [0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  'D': [0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  'C': [0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  'E': [0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  'Q': [0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0],
  'G': [0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],
  'H': [0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0],
  'I': [0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0],
  'L': [0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0],
  'K': [0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0],
  'M': [0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],
  'F': [0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],
  'P': [0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0],
  'S': [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0],
  'T': [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0],
  'W': [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0],
  'Y': [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],
  'V': [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
}
```

**Key Points:**
- Each amino acid is represented by a 20-dimensional vector
- Only one position has value 1, all others are 0
- This creates a unique identifier for each amino acid
- The encoding preserves no information about amino acid properties

## Amino Acid Similarity Matrix

### Biological Similarity Implementation

The system includes a similarity matrix that captures biological relationships between amino acids:

```typescript
// From: assignment1/src/utils/cnnUtils.ts (lines 24-44)
const aminoAcidSimilarity: { [key: string]: { [key: string]: number } } = {
  'A': { 'A': 1.0, 'G': 0.8, 'V': 0.7, 'L': 0.6, 'I': 0.6 },
  'R': { 'R': 1.0, 'K': 0.8, 'H': 0.6, 'Q': 0.5 },
  'N': { 'N': 1.0, 'D': 0.8, 'Q': 0.7, 'S': 0.6 },
  'D': { 'D': 1.0, 'E': 0.8, 'N': 0.8, 'Q': 0.6 },
  'C': { 'C': 1.0, 'S': 0.6, 'T': 0.5 },
  'E': { 'E': 1.0, 'D': 0.8, 'Q': 0.7, 'K': 0.6 },
  'Q': { 'Q': 1.0, 'E': 0.7, 'N': 0.7, 'R': 0.5 },
  'G': { 'G': 1.0, 'A': 0.8, 'S': 0.6 },
  'H': { 'H': 1.0, 'R': 0.6, 'K': 0.6, 'Y': 0.5 },
  'I': { 'I': 1.0, 'L': 0.8, 'V': 0.8, 'M': 0.7 },
  'L': { 'L': 1.0, 'I': 0.8, 'V': 0.7, 'M': 0.7 },
  'K': { 'K': 1.0, 'R': 0.8, 'Q': 0.6, 'E': 0.6 },
  'M': { 'M': 1.0, 'L': 0.7, 'I': 0.7, 'V': 0.6 },
  'F': { 'F': 1.0, 'Y': 0.8, 'W': 0.7, 'L': 0.6 },
  'P': { 'P': 1.0, 'A': 0.5, 'G': 0.5 },
  'S': { 'S': 1.0, 'T': 0.8, 'A': 0.6, 'G': 0.6 },
  'T': { 'T': 1.0, 'S': 0.8, 'A': 0.6, 'V': 0.6 },
  'W': { 'W': 1.0, 'F': 0.7, 'Y': 0.6 },
  'Y': { 'Y': 1.0, 'F': 0.8, 'H': 0.5, 'W': 0.6 },
  'V': { 'V': 1.0, 'I': 0.8, 'L': 0.7, 'A': 0.7 },
}
```

**Key Points:**
- Similarity scores range from 0.0 to 1.0
- Diagonal values are always 1.0 (self-similarity)
- Captures biological relationships (e.g., R and K are both basic amino acids)
- Used in motif matching and activation calculations

## CNN Kernel Implementation

### Main Convolution Function

The core CNN implementation performs 1D convolution on protein sequences:

```typescript
// From: assignment1/src/utils/cnnUtils.ts (lines 46-85)
export function generateActivationMap(sequence: ProteinSequence, config: KernelConfig): ActivationMap {
  const positions: ActivationPosition[] = []
  const sequenceLength = sequence.sequence.length
  const maxPosition = sequenceLength - config.width + 1
  
  let maxActivation = 0
  let minActivation = Infinity

  for (let pos = 0; pos < maxPosition; pos += config.stride) {
    const subsequence = sequence.sequence.substring(pos, pos + config.width)
    const activations: number[] = []

    // Calculate activation for each kernel
    for (let kernelId = 0; kernelId < config.numKernels; kernelId++) {
      const kernelWeights = config.weights[kernelId]
      let activation = 0

      // Convolution operation
      for (let i = 0; i < config.width; i++) {
        const aminoAcid = subsequence[i]
        const weight = kernelWeights[i]
        
        // Calculate similarity-based activation
        const baseActivation = weight * 0.5 // Base activation from weight
        const similarityBonus = calculateAminoAcidSimilarity(aminoAcid, kernelId, config)
        activation += baseActivation + similarityBonus
      }

      // Apply ReLU-like activation
      activation = Math.max(0, activation)
      activations.push(activation)

      // Update min/max
      maxActivation = Math.max(maxActivation, activation)
      minActivation = Math.min(minActivation, activation)
    }

    // Find matched motifs for this position
    const matchedMotifs = findMatchedMotifs(pos, subsequence, sequence.knownMotifs || [])

    positions.push({
      position: pos,
      activations,
      subsequence,
      matchedMotifs
    })
  }

  return {
    positions,
    maxActivation,
    minActivation
  }
}
```

**Key Components:**
1. **Sliding Window**: Kernel moves across sequence with configurable stride
2. **Multi-Kernel Processing**: Each position processed by all kernels
3. **Convolution Operation**: Weight-amino acid interaction calculation
4. **Activation Function**: ReLU-like activation (max(0, x))
5. **Motif Matching**: Biological validation of detected patterns

## Kernel-Specific Amino Acid Preferences

### Specialized Kernel Implementation

Each kernel is designed to detect specific amino acid properties:

```typescript
// From: assignment1/src/utils/cnnUtils.ts (lines 87-103)
function calculateAminoAcidSimilarity(aminoAcid: string, kernelId: number, config: KernelConfig): number {
  // Simplified similarity calculation based on kernel preferences
  const kernelWeights = config.weights[kernelId]
  
  // Define preferred amino acids for each kernel (simplified)
  const kernelPreferences = [
    ['G', 'A', 'S'], // Kernel 1 prefers small amino acids
    ['R', 'K', 'H'], // Kernel 2 prefers basic amino acids
    ['D', 'E', 'N']  // Kernel 3 prefers acidic amino acids
  ]

  const preferences = kernelPreferences[kernelId] || []
  if (preferences.includes(aminoAcid)) {
    return 0.3 // Bonus for preferred amino acids
  }

  return 0.0
}
```

**Kernel Specializations:**
- **Kernel 1**: Detects small amino acids (G, A, S) - often found in flexible regions
- **Kernel 2**: Detects basic amino acids (R, K, H) - often involved in DNA/RNA binding
- **Kernel 3**: Detects acidic amino acids (D, E, N) - often involved in catalytic sites

## Motif Discovery and Matching

### Biological Motif Detection

The system validates detected patterns against known biological motifs:

```typescript
// From: assignment1/src/utils/cnnUtils.ts (lines 105-140)
function findMatchedMotifs(position: number, subsequence: string, knownMotifs: Motif[]): Motif[] {
  return knownMotifs.filter(motif => {
    const motifStart = motif.start
    const motifEnd = motif.end
    const motifSequence = motif.sequence
    
    // Check if this position overlaps with a known motif
    const overlapStart = Math.max(position, motifStart)
    const overlapEnd = Math.min(position + subsequence.length, motifEnd)
    
    if (overlapStart < overlapEnd) {
      // Calculate overlap similarity
      const overlapLength = overlapEnd - overlapStart
      const motifOverlap = motifSequence.substring(
        Math.max(0, position - motifStart),
        Math.max(0, position - motifStart) + overlapLength
      )
      const subOverlap = subsequence.substring(
        Math.max(0, motifStart - position),
        Math.max(0, motifStart - position) + overlapLength
      )
      
      return calculateSequenceSimilarity(motifOverlap, subOverlap) > 0.7
    }
    
    return false
  })
}
```

**Key Features:**
- **Overlap Detection**: Finds regions where detected patterns overlap with known motifs
- **Similarity Threshold**: Uses 0.7 threshold for motif matching
- **Position Tracking**: Maintains exact position information for biological context

### Sequence Similarity Calculation

```typescript
// From: assignment1/src/utils/cnnUtils.ts (lines 142-160)
function calculateSequenceSimilarity(seq1: string, seq2: string): number {
  if (seq1.length !== seq2.length || seq1.length === 0) return 0
  
  let matches = 0
  for (let i = 0; i < seq1.length; i++) {
    const aa1 = seq1[i]
    const aa2 = seq2[i]
    
    if (aa1 === aa2) {
      matches++
    } else if (aminoAcidSimilarity[aa1]?.[aa2] > 0.6) {
      matches += 0.5
    }
  }
  
  return matches / seq1.length
}
```

**Similarity Scoring:**
- **Exact matches**: Full credit (1.0)
- **Similar amino acids**: Partial credit (0.5) if similarity > 0.6
- **Normalized score**: Final score divided by sequence length

## Sequence Logo Generation

### Position Weight Matrix Creation

The system generates sequence logos from high-activation positions:

```typescript
// From: assignment1/src/utils/cnnUtils.ts (lines 162-206)
export function generateSequenceLogo(positions: ActivationPosition[], kernelId: number, threshold: number = 0.5): any[] {
  const highActivationPositions = positions.filter(pos => pos.activations[kernelId] > threshold)
  
  if (highActivationPositions.length === 0) return []

  const logo = []
  const width = highActivationPositions[0].subsequence.length

  for (let i = 0; i < width; i++) {
    const aminoAcidCounts: { [key: string]: number } = {}
    let totalCount = 0

    highActivationPositions.forEach(pos => {
      const aa = pos.subsequence[i]
      aminoAcidCounts[aa] = (aminoAcidCounts[aa] || 0) + 1
      totalCount++
    })

    // Calculate frequencies
    const frequencies: { [key: string]: number } = {}
    Object.keys(aminoAcidCounts).forEach(aa => {
      frequencies[aa] = aminoAcidCounts[aa] / totalCount
    })

    logo.push({
      position: i,
      aminoAcids: frequencies,
      height: Math.max(...Object.values(frequencies))
    })
  }

  return logo
}
```

**Logo Generation Process:**
1. **Filter high-activation positions** using threshold
2. **Count amino acids** at each position
3. **Calculate frequencies** for each amino acid
4. **Generate position-specific data** for visualization

**⚠️ Important Fix**: The threshold should be relative to maxActivation:
```typescript
// Fixed threshold calculation in MotifDisplay.tsx
const sequenceLogo = generateSequenceLogo(activationMap.positions, selectedKernel, activationMap.maxActivation * 0.3)
```

## Interactive Visualization

### Kernel Visualization Component

The system provides real-time visualization of kernel operations:

```typescript
// From: assignment1/src/components/CNNVisualizer.tsx (lines 45-75)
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
```

**Visualization Features:**
- **Animated kernel scanning** across protein sequences
- **Color-coded amino acids** with biological color scheme
- **Kernel highlighting** showing current scanning window
- **Activation intensity** visualization
- **Horizontal scrolling** for long sequences

### Activation Plot Visualization

```typescript
// From: assignment1/src/components/CNNVisualizer.tsx (lines 100-130)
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
```

**Plot Features:**
- **Bar chart visualization** of activation values
- **Normalized heights** based on maximum activation
- **Interactive hover** showing exact activation values
- **Current position highlighting**
- **Horizontal scrolling** to prevent overflow

## Demo Sequences

### Pre-loaded Protein Examples

The system includes annotated protein sequences for demonstration:

```typescript
// From: assignment1/src/data/demoSequences.ts (lines 3-36)
export const demoSequences: DemoSequence[] = [
  {
    name: "Kinase Domain",
    sequence: "MNGTEGPNFYVPFSNATGVVRSPFEYPQYYLAEPWQFSMLAAYMFLLIVLGFPINFLTLYVTVQHKKLRTPLNYILLNLAVADLFMVLGGFTSTLYTSLHGYFVFGPTGCNLEGFFATLGGEIALWSLVVLAIERYVVVCKPMSNFRFGENHAIMGVAFTWVMALACAAPPLAGWSRYIPEGLQCSCGIDYYTLKPEVNNESFVIYMFVVHFTIPMIIIFFCYGQLVFTVKEAAAQQQESATTQKAEKEVTRMVIIMVIAFLICWVPYASVAFYIFTHQGSNFGPIFMTIPAFFAKSAAIYNPVIYIMMNKQFRNCMLTTICCGKNPLGDDEASATVSKTETSQVAPA",
    description: "Protein kinase domain with catalytic activity",
    category: "kinase",
    knownMotifs: [
      { name: "ATP binding site", start: 45, end: 55, sequence: "GXGXXG", confidence: 0.9, type: "motif" },
      { name: "Catalytic loop", start: 165, end: 175, sequence: "HRDLKPEN", confidence: 0.8, type: "motif" }
    ]
  },
  {
    name: "Zinc Finger",
    sequence: "MADPYKCSECGKSFSQKSNLKRHQRTHTGEKPYKCPECGKSFSRKSNLKRHMRTHTGEK",
    description: "C2H2 zinc finger transcription factor",
    category: "zinc-finger",
    knownMotifs: [
      { name: "Zinc finger 1", start: 8, end: 28, sequence: "CSECGKSFSQKSNLKRHQRTH", confidence: 0.95, type: "domain" },
      { name: "Zinc finger 2", start: 38, end: 58, sequence: "CPECGKSFSRKSNLKRHMRTH", confidence: 0.95, type: "domain" }
    ]
  },
  {
    name: "Transmembrane Protein",
    sequence: "MALWMRLLPLLALLALWGPDPAAAFVNQHLCGSHLVEALYLVCGERGFFYTPKT",
    description: "Transmembrane receptor protein",
    category: "transmembrane",
    knownMotifs: [
      { name: "Signal peptide", start: 1, end: 24, sequence: "MALWMRLLPLLALLALWGPDPAA", confidence: 0.85, type: "signal" },
      { name: "Transmembrane domain", start: 25, end: 45, sequence: "AFVNQHLCGSHLVEALYLVCG", confidence: 0.9, type: "domain" }
    ]
  }
]
```

**Demo Features:**
- **Kinase domains** with ATP binding and catalytic motifs
- **Zinc finger proteins** with DNA binding domains
- **Transmembrane proteins** with signal peptides
- **Annotated motifs** with confidence scores and types

## Working Examples

### Example 1: Kinase Domain Analysis

**Step-by-step walkthrough:**

1. **Load the Kinase Domain sequence**:
   - Click "Show Examples" in the Input Pane
   - Select "Kinase Domain" from the demo sequences
   - The sequence loads: `MNGTEGPNFYVPFSNATGVVRSPFEYPQYYLAEPWQFSMLAAYMFLLIVLGFPINFLTLYVTVQHKKLRTPLNYILLNLAVADLFMVLGGFTSTLYTSLHGYFVFGPTGCNLEGFFATLGGEIALWSLVVLAIERYVVVCKPMSNFRFGENHAIMGVAFTWVMALACAAPPLAGWSRYIPEGLQCSCGIDYYTLKPEVNNESFVIYMFVVHFTIPMIIIFFCYGQLVFTVKEAAAQQQESATTQKAEKEVTRMVIIMVIAFLICWVPYASVAFYIFTHQGSNFGPIFMTIPAFFAKSAAIYNPVIYIMMNKQFRNCMLTTICCGKNPLGDDEASATVSKTETSQVAPA`

2. **Configure parameters**:
   - Set Kernel Width: 5
   - Set Stride: 1
   - Set Number of Kernels: 3

3. **Run the analysis**:
   - Click "Auto Play" to watch kernels scan
   - Observe Kernel 1 (small amino acid detector) showing high activation around position 45-55
   - This corresponds to the ATP binding site motif "GXGXXG"

4. **Expected Results**:
   - **Kernel 1** should show high activation at positions containing G, A, S
   - **ATP binding site** (positions 45-55) should be detected
   - **Sequence logo** should show G preference at positions 1, 3, 6

### Example 2: Zinc Finger Analysis

**Step-by-step walkthrough:**

1. **Load the Zinc Finger sequence**:
   - Select "Zinc Finger" from demo sequences
   - Sequence: `MADPYKCSECGKSFSQKSNLKRHQRTHTGEKPYKCPECGKSFSRKSNLKRHMRTHTGEK`

2. **Configure parameters**:
   - Set Kernel Width: 7
   - Set Stride: 1
   - Set Number of Kernels: 3

3. **Run the analysis**:
   - Focus on Kernel 2 (basic amino acid detector)
   - Watch for high activations in zinc finger domains (positions 8-28 and 38-58)

4. **Expected Results**:
   - **Kernel 2** should show high activation in zinc finger regions
   - **Basic amino acids** (R, K, H) should be prominent
   - **Sequence logo** should show R/K/H preferences in DNA binding regions

### Example 3: Transmembrane Protein Analysis

**Step-by-step walkthrough:**

1. **Load the Transmembrane Protein sequence**:
   - Select "Transmembrane Protein" from demo sequences
   - Sequence: `MALWMRLLPLLALLALWGPDPAAAFVNQHLCGSHLVEALYLVCGERGFFYTPKT`

2. **Configure parameters**:
   - Set Kernel Width: 6
   - Set Stride: 1
   - Set Number of Kernels: 3

3. **Run the analysis**:
   - Observe signal peptide detection (positions 1-24)
   - Look for transmembrane domain patterns (positions 25-45)

4. **Expected Results**:
   - **Signal peptide** should be detected at N-terminus
   - **Hydrophobic amino acids** should show patterns
   - **Sequence logo** should reveal hydrophobic preferences

## FASTA File Parsing

### Proper FASTA Format Handling

The system correctly parses FASTA files by separating header information from sequence data:

```typescript
// From: assignment1/src/components/InputPane.tsx (lines 35-85)
const parseFASTA = (content: string): { name: string; sequence: string; error?: string } => {
  const lines = content.split('\n')
  let name = 'Uploaded Sequence'
  let sequence = ''
  let inSequence = false
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    
    // Skip empty lines
    if (!line) continue
    
    // Handle header line (starts with >)
    if (line.startsWith('>')) {
      // If we already have a sequence, this is a new entry (multi-FASTA)
      if (sequence && inSequence) {
        break // Only process the first sequence for now
      }
      
      // Extract header information
      const header = line.substring(1).trim()
      const spaceIndex = header.indexOf(' ')
      
      if (spaceIndex > 0) {
        name = header.substring(0, spaceIndex)
      } else {
        name = header
      }
      
      inSequence = true
      continue
    }
    
    // Skip comment lines (start with ;)
    if (line.startsWith(';')) continue
    
    // Process sequence lines
    if (inSequence) {
      // Remove any whitespace and convert to uppercase
      const cleanLine = line.replace(/\s/g, '').toUpperCase()
      sequence += cleanLine
    }
  }
  
  // Validate the sequence
  if (!sequence) {
    return { name: '', sequence: '', error: 'No valid sequence found in FASTA file' }
  }
  
  const validation = validateAminoAcidSequence(sequence)
  if (!validation.isValid) {
    return { 
      name, 
      sequence, 
      error: `Invalid amino acid characters found: ${validation.invalidChars.join(', ')}. Valid characters are: ACDEFGHIKLMNPQRSTVWY` 
    }
  }
  
  return { name, sequence }
}
```

**FASTA Format Rules:**
1. **Header Line**: Starts with `>` followed by sequence identifier
2. **Sequence Lines**: Amino acid sequences in one-letter code
3. **Comments**: Lines starting with `;` are ignored
4. **Whitespace**: Removed from sequence lines
5. **Case Insensitive**: Converted to uppercase

### Example FASTA File

```
>sp|P12345|KINASE_HUMAN Protein kinase domain
MNGTEGPNFYVPFSNATGVVRSPFEYPQYYLAEPWQFSMLAAYMFLLIVLGFPINFLTLYVTVQHKKLRTPLNYILLNLAVADLFMVLGGFTSTLYTSLHGYFVFGPTGCNLEGFFATLGGEIALWSLVVLAIERYVVVCKPMSNFRFGENHAIMGVAFTWVMALACAAPPLAGWSRYIPEGLQCSCGIDYYTLKPEVNNESFVIYMFVVHFTIPMIIIFFCYGQLVFTVKEAAAQQQESATTQKAEKEVTRMVIIMVIAFLICWVPYASVAFYIFTHQGSNFGPIFMTIPAFFAKSAAIYNPVIYIMMNKQFRNCMLTTICCGKNPLGDDEASATVSKTETSQVAPA
```

**Parsing Process:**
1. **Extract Header**: `sp|P12345|KINASE_HUMAN Protein kinase domain`
2. **Extract Name**: `sp|P12345|KINASE_HUMAN` (before first space)
3. **Extract Sequence**: All lines after header (excluding comments)
4. **Validate**: Check for valid amino acid characters
5. **Convert**: To uppercase and remove whitespace

### Amino Acid Validation

```typescript
// From: assignment1/src/components/InputPane.tsx (lines 20-32)
const validAminoAcids = new Set('ACDEFGHIKLMNPQRSTVWY')

const validateAminoAcidSequence = (sequence: string): { isValid: boolean; invalidChars: string[] } => {
  const invalidChars: string[] = []
  const upperSequence = sequence.toUpperCase()
  
  for (let i = 0; i < upperSequence.length; i++) {
    const char = upperSequence[i]
    if (!validAminoAcids.has(char)) {
      invalidChars.push(char)
    }
  }
  
  return {
    isValid: invalidChars.length === 0,
    invalidChars: [...new Set(invalidChars)] // Remove duplicates
  }
}
```

**Validation Features:**
- **Valid Characters**: Only standard 20 amino acids (ACDEFGHIKLMNPQRSTVWY)
- **Case Insensitive**: Automatically converts to uppercase
- **Error Reporting**: Lists invalid characters found
- **Duplicate Removal**: Shows unique invalid characters

## UI Layout and Design

### Improved Information Hierarchy

The UI has been redesigned to prioritize the most important information:

```typescript
// From: assignment1/src/App.tsx (lines 75-95)
{/* Analysis Section - Only show when sequence is loaded */}
{currentSequence && activationMap && (
  <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
    {/* Left Sidebar - Controls */}
    <div className="xl:col-span-1">
      <Sidebar />
    </div>

    {/* Main Analysis Area */}
    <div className="xl:col-span-4 space-y-6">
      {/* Real-time Analysis Results - Top Priority */}
      <MotifDisplay />
      
      {/* CNN Visualization - Secondary Priority */}
      <CNNVisualizer />
    </div>
  </div>
)}
```

**Key Improvements:**
1. **Analysis Results First**: Most important information appears at the top
2. **Better Grid Layout**: 5-column grid for better space utilization
3. **Responsive Design**: Adapts to different screen sizes
4. **Overflow Prevention**: Horizontal scrolling for long sequences

### Analysis Results Component

The analysis results are now prominently displayed:

```typescript
// From: assignment1/src/components/MotifDisplay.tsx (lines 25-65)
{/* Analysis Summary - Top Priority */}
<div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center">
      <TrendingUp className="w-6 h-6 text-blue-600 mr-2" />
      <h3 className="text-xl font-semibold text-blue-900">Analysis Results</h3>
    </div>
  </div>

  {/* Key Metrics */}
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
    <div className="bg-white rounded-lg p-3 text-center border border-blue-200">
      <div className="text-2xl font-bold text-blue-600">
        {highActivationPositions.length}
      </div>
      <div className="text-sm text-blue-700">High Activations</div>
    </div>
    {/* ... more metrics */}
  </div>
</div>
```

**Design Features:**
- **Prominent Header**: Clear visual hierarchy
- **Key Metrics Cards**: Important numbers at a glance
- **Color-coded Information**: Different colors for different data types
- **Quick Insights**: Bullet points for immediate understanding

### Overflow Prevention

Fixed overflow issues in visualization components:

```typescript
// From: assignment1/src/components/CNNVisualizer.tsx (lines 110-130)
{/* Fixed height container with horizontal scroll */}
<div className="bg-gray-50 rounded-lg p-4">
  <div className="overflow-x-auto">
    <div className="flex items-end space-x-1 h-32 min-w-max">
      {activationMap.positions.map((pos, index) => (
        <motion.div
          key={index}
          className={`w-4 bg-primary-500 rounded-t transition-all duration-300`}
          style={{ height: `${Math.max(height, 2)}%` }}
        >
          {/* ... content */}
        </motion.div>
      ))}
    </div>
  </div>
</div>
```

**Overflow Fixes:**
- **Fixed Width Bars**: `w-4` instead of `flex-1` to prevent squashing
- **Horizontal Scroll**: `overflow-x-auto` for long sequences
- **Minimum Width**: `min-w-max` to prevent content compression
- **Responsive Design**: Adapts to container size

## Troubleshooting Common Issues

### Issue 1: Sequence Logos Not Visible

**Problem**: Sequence logos appear empty or don't show amino acid colors.

**Root Cause**: 
1. Missing amino acid color CSS classes
2. Incorrect threshold calculation

**Solution**:
```css
/* Add to src/index.css */
.bg-amino-A { @apply bg-red-500; }
.bg-amino-R { @apply bg-teal-400; }
.bg-amino-N { @apply bg-blue-400; }
/* ... continue for all 20 amino acids */
```

```typescript
// Fix threshold calculation in MotifDisplay.tsx
const sequenceLogo = generateSequenceLogo(
  activationMap.positions, 
  selectedKernel, 
  activationMap.maxActivation * 0.3  // Use relative threshold
)
```

### Issue 2: No High Activations Detected

**Problem**: No high activation positions are found.

**Root Cause**: 
1. Threshold too high
2. Kernel width too large
3. Sequence doesn't contain target amino acids

**Solution**:
```typescript
// Adjust threshold dynamically
const highActivationPositions = activationMap.positions.filter(
  pos => pos.activations[selectedKernel] > activationMap.maxActivation * 0.3  // Lower threshold
)
```

### Issue 3: Demo Sequences Not Loading

**Problem**: Demo sequences don't appear or can't be selected.

**Root Cause**: 
1. Missing import statement
2. Incorrect component props

**Solution**:
```typescript
// Ensure proper import in InputPane.tsx
import { demoSequences } from '../data/demoSequences'

// Verify demo sequence structure
console.log('Demo sequences:', demoSequences)
```

### Issue 4: Motif Matching Not Working

**Problem**: Known motifs are not being detected.

**Root Cause**: 
1. Similarity threshold too high
2. Motif position calculations incorrect

**Solution**:
```typescript
// Lower similarity threshold
return calculateSequenceSimilarity(motifOverlap, subOverlap) > 0.6  // Instead of 0.7

// Add debugging
console.log('Motif overlap:', motifOverlap, subOverlap, similarity)
```

### Issue 5: Performance Issues with Long Sequences

**Problem**: Application becomes slow with sequences >1000 amino acids.

**Root Cause**: 
1. Too many kernel calculations
2. Large activation maps

**Solution**:
```typescript
// Optimize for long sequences
const optimizedConfig = {
  width: 5,
  stride: 2,  // Increase stride
  numKernels: 2,  // Reduce kernels
  weights: kernelConfig.weights.slice(0, 2)
}
```

### Issue 6: UI Overflow and Layout Problems

**Problem**: Content overflows or layout breaks on different screen sizes.

**Root Cause**: 
1. Fixed widths without responsive design
2. No overflow handling for long sequences

**Solution**:
```typescript
// Use responsive grid layout
<div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

// Add overflow handling
<div className="overflow-x-auto">
  <div className="min-w-max">
    {/* content */}
  </div>
</div>
```

### Issue 7: FASTA File Parsing Errors

**Problem**: FASTA files are not parsed correctly or show errors.

**Root Cause**: 
1. Invalid FASTA format
2. Non-standard amino acid characters
3. Missing header line

**Solution**:
```typescript
// Check FASTA format
const isValidFASTA = (content: string): boolean => {
  const lines = content.split('\n')
  return lines.some(line => line.trim().startsWith('>'))
}

// Validate amino acids
const validAminoAcids = new Set('ACDEFGHIKLMNPQRSTVWY')
const isValidAminoAcid = (char: string): boolean => {
  return validAminoAcids.has(char.toUpperCase())
}
```

**FASTA Format Requirements:**
- **Header Line**: Must start with `>`
- **Sequence**: Only valid amino acid characters
- **File Extension**: `.fasta`, `.fa`, or `.txt`
- **Encoding**: UTF-8 text format

## Conclusion

This implementation demonstrates how CNNs can be effectively applied to protein sequence analysis by:

1. **Using biological embeddings** that capture amino acid properties
2. **Implementing specialized kernels** for different amino acid types
3. **Providing real-time visualization** of convolution operations
4. **Validating results** against known biological motifs
5. **Creating educational tools** for understanding deep learning in biology
6. **Designing intuitive UI** with proper information hierarchy
7. **Properly parsing FASTA files** with header separation and validation

The system successfully bridges the gap between abstract CNN concepts and concrete biological applications, making it an excellent platform for learning about both machine learning and protein biology.

**Key Improvements Applied:**
- ✅ **Better Information Hierarchy**: Analysis results moved to top
- ✅ **Fixed Overflow Issues**: Horizontal scrolling for long sequences
- ✅ **Responsive Design**: Adapts to different screen sizes
- ✅ **Prominent Analysis Display**: Key metrics and insights highlighted
- ✅ **Improved Visual Design**: Color-coded information and better layout
- ✅ **Enhanced User Experience**: Clear navigation and feedback
- ✅ **Robust FASTA Parsing**: Proper header/sequence separation and validation
