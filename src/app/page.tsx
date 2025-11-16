'use client'

import { Box } from '@chakra-ui/react'
import { useState } from 'react'

type Square = {
  id: string
  gridX: number
  gridY: number
  color: 'purple' | 'blue' | 'white' | 'black'
}

const SQUARE_SIZE = 50 // Reduced from 100px to 50px

const colors = {
  purple: '#8c1c84',
  blue: '#45a2f8',
  white: '#FFFFFF',
  black: '#000000',
}

const colorCycle: Array<Square['color']> = ['purple', 'blue', 'white', 'black']

export default function Home() {
  const [squares, setSquares] = useState<Square[]>([])
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 })
  const [cursorColor, setCursorColor] = useState('#8c1c84') // Default purple
  // Center 0,0 at the middle of the screen on initial load
  const [viewportOffset, setViewportOffset] = useState(() => ({
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
  }))
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [hasDragged, setHasDragged] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null)
  const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(null)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // Handle dragging
    if (isDragging) {
      const deltaX = e.clientX - dragStart.x
      const deltaY = e.clientY - dragStart.y
      // Apply damping factor to soften the drag (0.7 = 70% of movement)
      const dampingFactor = 0.7
      setViewportOffset((prev) => ({
        x: prev.x + deltaX * dampingFactor,
        y: prev.y + deltaY * dampingFactor,
      }))
      setDragStart({ x: e.clientX, y: e.clientY })
      setHasDragged(true)
      return
    }

    // Calculate grid position accounting for viewport offset and zoom
    const scaledSquareSize = SQUARE_SIZE * zoom
    const gridX = Math.floor((e.clientX - viewportOffset.x) / scaledSquareSize)
    const gridY = Math.floor((e.clientY - viewportOffset.y) / scaledSquareSize)
    setCursorPosition({ x: gridX, y: gridY })

    // Find if there's a square at this position
    const gridId = `${gridX}-${gridY}`
    const existingSquare = squares.find((square) => square.id === gridId)

    if (existingSquare) {
      // Show the next color in the cycle
      const currentColorIndex = colorCycle.indexOf(existingSquare.color)
      const nextColor = colorCycle[(currentColorIndex + 1) % colorCycle.length]
      setCursorColor(colors[nextColor])
    } else {
      // Show purple for new square
      setCursorColor(colors.purple)
    }
  }

  const handlePageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Don't create squares if we just finished dragging
    if (hasDragged) {
      setHasDragged(false)
      return
    }

    // Snap to grid accounting for viewport offset and zoom
    const scaledSquareSize = SQUARE_SIZE * zoom
    const gridX = Math.floor((e.clientX - viewportOffset.x) / scaledSquareSize)
    const gridY = Math.floor((e.clientY - viewportOffset.y) / scaledSquareSize)
    const gridId = `${gridX}-${gridY}`

    // Check if clicked on an existing square
    const clickedSquareIndex = squares.findIndex((square) => square.id === gridId)

    if (clickedSquareIndex !== -1) {
      // Cycle to next color
      const clickedSquare = squares[clickedSquareIndex]
      const currentColorIndex = colorCycle.indexOf(clickedSquare.color)
      const nextColor = colorCycle[(currentColorIndex + 1) % colorCycle.length]

      const updatedSquares = [...squares]
      updatedSquares[clickedSquareIndex] = { ...clickedSquare, color: nextColor }
      setSquares(updatedSquares)

      // Update cursor color immediately to reflect the new next color
      const nextColorIndex = (currentColorIndex + 2) % colorCycle.length
      const colorAfterNext = colorCycle[nextColorIndex]
      setCursorColor(colors[colorAfterNext])
    } else {
      // Create new square with purple color
      setSquares([...squares, { id: gridId, gridX, gridY, color: 'purple' }])

      // Update cursor to show blue (next after purple)
      setCursorColor(colors.blue)
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Right click or middle click to drag
    if (e.button === 2 || e.button === 1) {
      e.preventDefault()
      setIsDragging(true)
      setHasDragged(false)
      setDragStart({ x: e.clientX, y: e.clientY })
      return
    }

    // Left click - start long press timer for dragging
    if (e.button === 0) {
      const timer = setTimeout(() => {
        setIsDragging(true)
        setHasDragged(false)
        setDragStart({ x: e.clientX, y: e.clientY })
      }, 300) // 300ms hold to start dragging
      setLongPressTimer(timer)
    }
  }

  const handleMouseUp = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer)
      setLongPressTimer(null)
    }
    setIsDragging(false)
  }

  const handleMouseLeave = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer)
      setLongPressTimer(null)
    }
    setIsDragging(false)
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.95 : 1.05
    setZoom((prevZoom) => Math.max(0.1, Math.min(5, prevZoom * delta)))
  }

  // Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      // Two finger touch - prepare for pinch zoom
      const touch1 = e.touches[0]
      const touch2 = e.touches[1]
      const distance = Math.sqrt(
        Math.pow(touch2.clientX - touch1.clientX, 2) +
          Math.pow(touch2.clientY - touch1.clientY, 2)
      )
      setLastTouchDistance(distance)
    } else if (e.touches.length === 1) {
      // Single touch - start long press timer
      const touch = e.touches[0]
      const timer = setTimeout(() => {
        setIsDragging(true)
        setHasDragged(false)
        setDragStart({ x: touch.clientX, y: touch.clientY })
      }, 300)
      setLongPressTimer(timer)
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && lastTouchDistance !== null) {
      // Pinch zoom
      const touch1 = e.touches[0]
      const touch2 = e.touches[1]
      const distance = Math.sqrt(
        Math.pow(touch2.clientX - touch1.clientX, 2) +
          Math.pow(touch2.clientY - touch1.clientY, 2)
      )
      const scale = distance / lastTouchDistance
      setZoom((prevZoom) => Math.max(0.1, Math.min(5, prevZoom * scale)))
      setLastTouchDistance(distance)
    } else if (e.touches.length === 1 && isDragging) {
      // Pan with one finger while dragging
      const touch = e.touches[0]
      const deltaX = touch.clientX - dragStart.x
      const deltaY = touch.clientY - dragStart.y
      // Apply damping factor to soften the drag (0.7 = 70% of movement)
      const dampingFactor = 0.7
      setViewportOffset((prev) => ({
        x: prev.x + deltaX * dampingFactor,
        y: prev.y + deltaY * dampingFactor,
      }))
      setDragStart({ x: touch.clientX, y: touch.clientY })
      setHasDragged(true)
    }
  }

  const handleTouchEnd = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer)
      setLongPressTimer(null)
    }
    setIsDragging(false)
    setLastTouchDistance(null)
  }

  return (
    <Box
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
      bg="#000000"
      onClick={handlePageClick}
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onContextMenu={(e) => e.preventDefault()}
      cursor={isDragging ? 'grabbing' : 'none'}
      style={{ touchAction: 'none' }}
    >
      {squares.map((square) => {
        const scaledSquareSize = SQUARE_SIZE * zoom
        return (
          <Box
            key={square.id}
            position="absolute"
            left={`${square.gridX * scaledSquareSize + viewportOffset.x}px`}
            top={`${square.gridY * scaledSquareSize + viewportOffset.y}px`}
            w={`${scaledSquareSize}px`}
            h={`${scaledSquareSize}px`}
            bg={colors[square.color]}
          />
        )
      })}

      {/* Custom cursor */}
      {!isDragging && (
        <Box
          position="absolute"
          left={`${cursorPosition.x * SQUARE_SIZE * zoom + viewportOffset.x}px`}
          top={`${cursorPosition.y * SQUARE_SIZE * zoom + viewportOffset.y}px`}
          w={`${SQUARE_SIZE * zoom}px`}
          h={`${SQUARE_SIZE * zoom}px`}
          border={`${SQUARE_SIZE * zoom * 0.05}px solid`}
          borderColor={cursorColor}
          pointerEvents="none"
          transition="left 0.05s ease-out, top 0.05s ease-out, border-color 0.1s ease-out, width 0.1s ease-out, height 0.1s ease-out"
          boxShadow={`0 0 10px ${cursorColor}40`}
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          {/* <Text
            fontSize={`${Math.max(8, 12 * zoom)}px`}
            color={cursorColor}
            fontWeight="bold"
            userSelect="none"
          >
            {cursorPosition.x},{cursorPosition.y}
          </Text> */}
        </Box>
      )}
    </Box>
  )
}
