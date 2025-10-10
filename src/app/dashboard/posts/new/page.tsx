'use client'

import {useActionState, useState} from 'react'
import {ArrowLeft, Save} from 'lucide-react'
import Link from 'next/link'
import {SimpleEditor} from '@/components/tiptap-templates/simple/simple-editor'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Label} from '@/components/ui/label'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from '@/components/ui/select'
import {createPostAction} from "@/app/actions/post";
import {SubmitButton} from "@/components/auth/submit-button";


export default function NewPostPage() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>('draft')
  const [state, formAction] = useActionState(createPostAction, { error: '' })

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/posts">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">새 게시물 작성</h1>
            <p className="text-gray-600 mt-1">Tiptap 에디터로 리치 콘텐츠를 작성하세요</p>
          </div>
        </div>
      </div>

      <form action={formAction} className="space-y-6">
        {/* 제목 및 상태 */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">제목</Label>
            <Input
              id="title"
              name="title"
              placeholder="게시물 제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="text-lg"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">상태</Label>
            <Select value={status} name="status" onValueChange={(value: any) => setStatus(value)}>
              <SelectTrigger id="status" className="w-[200px]">
                <SelectValue placeholder="상태 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">임시저장</SelectItem>
                <SelectItem value="published">발행</SelectItem>
                <SelectItem value="archived">보관</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-gray-500">
              {status === 'draft' && '작성 중인 게시물입니다'}
              {status === 'published' && '공개된 게시물입니다'}
              {status === 'archived' && '보관된 게시물입니다'}
            </p>
          </div>
        </div>

        {/* 에디터 */}
        <input type="hidden" name="content" value={content} />
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200 px-6 py-3 bg-gray-50">
            <Label>본문</Label>
          </div>
          <div className="p-6">
            <SimpleEditor initialContent={content} onChange={setContent} />
          </div>
        </div>

         {/*하단 액션*/}
        <div className="flex items-center justify-between">
          <Link href="/dashboard/posts">
            <Button type="button" variant="outline">
              취소
            </Button>
          </Link>
          <SubmitButton>
            <Save className="h-4 w-4" />저장
          </SubmitButton>
        </div>

        {/* 서버 에러 표시 */}
        {state?.error && (
          <p className="text-sm text-destructive">{state.error}</p>
        )}
      </form>
    </div>
  )
}
