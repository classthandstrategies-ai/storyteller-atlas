"use client"

import { useState, KeyboardEvent } from "react"
import { X } from "lucide-react"

interface TagInputProps {
  tags: string[]
  onChange: (tags: string[]) => void
  placeholder?: string
  maxTags?: number
}

export function TagInput({ tags, onChange, placeholder = "Add a tag...", maxTags = 10 }: TagInputProps) {
  const [inputValue, setInputValue] = useState("")

  const addTag = (value: string) => {
    const trimmed = value.trim().replace(/,$/, "").trim()
    if (!trimmed) return
    if (tags.length >= maxTags) return
    if (tags.includes(trimmed)) return
    onChange([...tags, trimmed])
    setInputValue("")
  }

  const removeTag = (index: number) => {
    onChange(tags.filter((_, i) => i !== index))
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      addTag(inputValue)
    } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      removeTag(tags.length - 1)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (val.endsWith(",")) {
      addTag(val)
    } else {
      setInputValue(val)
    }
  }

  return (
    <div
      className="flex flex-wrap gap-1.5 min-h-[44px] w-full rounded-md border border-teal-200 bg-teal-50/30 px-3 py-2 focus-within:ring-2 focus-within:ring-saffron-600 focus-within:border-saffron-600 transition-all"
    >
      {tags.map((tag, index) => (
        <span
          key={index}
          className="inline-flex items-center gap-1 rounded-full bg-saffron-600 text-white text-xs font-medium px-2.5 py-1"
        >
          {tag}
          <button
            type="button"
            onClick={() => removeTag(index)}
            className="ml-0.5 hover:text-saffron-200 transition-colors focus:outline-none"
            aria-label={`Remove tag ${tag}`}
          >
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      {tags.length < maxTags && (
        <input
          type="text"
          value={inputValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[120px] bg-transparent text-sm text-ink-900 placeholder:text-teal-400 focus:outline-none"
          aria-label="Add tag"
        />
      )}
      {tags.length >= maxTags && (
        <span className="text-xs text-teal-500 self-center ml-1">Max {maxTags} tags</span>
      )}
    </div>
  )
}
