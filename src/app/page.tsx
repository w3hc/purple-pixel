'use client'

import { Box, Text } from '@chakra-ui/react'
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

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const gridX = Math.floor(e.clientX / SQUARE_SIZE)
    const gridY = Math.floor(e.clientY / SQUARE_SIZE)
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
    // Snap to grid
    const gridX = Math.floor(e.clientX / SQUARE_SIZE)
    const gridY = Math.floor(e.clientY / SQUARE_SIZE)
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
    } else {
      // Create new square with purple color
      setSquares([...squares, { id: gridId, gridX, gridY, color: 'purple' }])
    }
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
      cursor="none"
    >
      {squares.map((square) => (
        <Box
          key={square.id}
          position="absolute"
          left={`${square.gridX * SQUARE_SIZE}px`}
          top={`${square.gridY * SQUARE_SIZE}px`}
          w={`${SQUARE_SIZE}px`}
          h={`${SQUARE_SIZE}px`}
          bg={colors[square.color]}
        />
      ))}

      {/* Custom cursor */}
      <Box
        position="absolute"
        left={`${cursorPosition.x * SQUARE_SIZE}px`}
        top={`${cursorPosition.y * SQUARE_SIZE}px`}
        w={`${SQUARE_SIZE}px`}
        h={`${SQUARE_SIZE}px`}
        border="2px solid"
        borderColor={cursorColor}
        pointerEvents="none"
        transition="left 0.05s ease-out, top 0.05s ease-out, border-color 0.1s ease-out"
        boxShadow={`0 0 10px ${cursorColor}40`}
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Text fontSize="xs" color={cursorColor} fontWeight="bold" userSelect="none">
          {cursorPosition.x},{cursorPosition.y}
        </Text>
      </Box>
    </Box>
  )
}
