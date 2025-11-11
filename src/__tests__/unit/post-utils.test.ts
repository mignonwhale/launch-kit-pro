/**
 * post-utils.ts 유틸리티 함수 단위 테스트
 *
 * 테스트 목적:
 * - XSS 공격 방지 검증
 * - HTML 파싱 정확성 검증
 * - 엣지 케이스 처리 확인
 */

import { describe, it, expect } from 'vitest'
import {
  sanitizeContent,
  extractTextFromHtml,
  extractImageUrls,
  extractBlobUrls
} from '@/lib/post-utils'

describe('post-utils - sanitizeContent', () => {
  it('should remove script tags (XSS prevention)', () => {
    const html = '<p>Hello</p><script>alert("xss")</script>'
    const result = sanitizeContent(html)

    expect(result).not.toContain('<script>')
    expect(result).not.toContain('alert')
    expect(result).toContain('Hello')
  })

  it('should remove onclick attributes (XSS prevention)', () => {
    const html = '<button onclick="alert(\'xss\')">Click</button>'
    const result = sanitizeContent(html)

    expect(result).not.toContain('onclick')
    expect(result).toContain('Click')
  })

  it('should allow safe HTML tags', () => {
    const html = '<p>Hello <strong>World</strong></p><ul><li>Item</li></ul>'
    const result = sanitizeContent(html)

    expect(result).toContain('<p>')
    expect(result).toContain('<strong>')
    expect(result).toContain('<ul>')
    expect(result).toContain('<li>')
  })

  it('should allow img tags with src attribute', () => {
    const html = '<img src="test.jpg" alt="Test">'
    const result = sanitizeContent(html)

    expect(result).toContain('<img')
    expect(result).toContain('src="test.jpg"')
  })

  it('should handle empty string', () => {
    const result = sanitizeContent('')
    expect(result).toBe('')
  })

  it('should handle plain text without HTML', () => {
    const text = 'Plain text without tags'
    const result = sanitizeContent(text)
    expect(result).toBe(text)
  })
})

describe('post-utils - extractTextFromHtml', () => {
  it('should extract plain text from HTML', () => {
    const html = '<p>Hello <strong>World</strong></p>'
    const result = extractTextFromHtml(html)

    expect(result).toBe('Hello World')
  })

  it('should remove all HTML tags', () => {
    const html = '<div><p>Paragraph</p><ul><li>Item</li></ul></div>'
    const result = extractTextFromHtml(html)

    expect(result).not.toContain('<')
    expect(result).not.toContain('>')
    expect(result).toContain('Paragraph')
    expect(result).toContain('Item')
  })

  it('should handle nested HTML tags', () => {
    const html = '<div><p><strong><em>Text</em></strong></p></div>'
    const result = extractTextFromHtml(html)

    expect(result).toBe('Text')
  })

  it('should handle empty HTML', () => {
    const result = extractTextFromHtml('')
    expect(result).toBe('')
  })

  it('should trim whitespace', () => {
    const html = '  <p>  Text  </p>  '
    const result = extractTextFromHtml(html)

    expect(result).toBe('Text')
  })

  it('should handle special characters', () => {
    const html = '<p>&lt;Hello&gt; &amp; &quot;World&quot;</p>'
    const result = extractTextFromHtml(html)

    // sanitize-html이 &quot;만 디코딩하고 나머지는 유지
    expect(result).toBe('&lt;Hello&gt; &amp; "World"')
  })
})

describe('post-utils - extractImageUrls', () => {
  it('should extract single image URL', () => {
    const html = '<p>Text</p><img src="test.jpg">'
    const result = extractImageUrls(html)

    expect(result).toEqual(['test.jpg'])
  })

  it('should extract multiple image URLs', () => {
    const html = '<img src="test1.jpg"><p>text</p><img src="test2.jpg">'
    const result = extractImageUrls(html)

    expect(result).toEqual(['test1.jpg', 'test2.jpg'])
  })

  it('should handle images without src attribute', () => {
    const html = '<img alt="No src"><img src="valid.jpg">'
    const result = extractImageUrls(html)

    expect(result).toEqual(['valid.jpg'])
  })

  it('should return empty array when no images', () => {
    const html = '<p>No images here</p>'
    const result = extractImageUrls(html)

    expect(result).toEqual([])
  })

  it('should handle Supabase Storage URLs', () => {
    const html = '<img src="https://example.supabase.co/storage/v1/object/public/post-images/test.jpg">'
    const result = extractImageUrls(html)

    expect(result[0]).toContain('supabase.co')
    expect(result[0]).toContain('post-images')
  })

  it('should exclude blob URLs', () => {
    const html = '<img src="blob:http://localhost:3000/abc-123">'
    const result = extractImageUrls(html)

    // extractImageUrls는 blob URL을 제외함 (line 112-114)
    expect(result).toHaveLength(0)
  })
})

describe('post-utils - extractBlobUrls', () => {
  it('should extract blob URLs from HTML', () => {
    const html = '<img src="blob:http://localhost:3000/abc-123">'
    const result = extractBlobUrls(html)

    expect(result).toEqual(['blob:http://localhost:3000/abc-123'])
  })

  it('should not extract regular URLs', () => {
    const html = '<img src="https://example.com/image.jpg">'
    const result = extractBlobUrls(html)

    expect(result).toEqual([])
  })

  it('should extract multiple blob URLs', () => {
    const html = `
      <img src="blob:http://localhost:3000/abc-123">
      <img src="https://example.com/image.jpg">
      <img src="blob:http://localhost:3000/def-456">
    `
    const result = extractBlobUrls(html)

    expect(result).toHaveLength(2)
    expect(result[0]).toContain('abc-123')
    expect(result[1]).toContain('def-456')
  })

  it('should handle empty HTML', () => {
    const result = extractBlobUrls('')
    expect(result).toEqual([])
  })
})