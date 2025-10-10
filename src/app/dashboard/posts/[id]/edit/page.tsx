'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {ArrowLeft, Eye, Save, Trash2} from 'lucide-react';
import {SimpleEditor} from "@/components/tiptap-templates/simple/simple-editor";

interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  is_public: boolean;
}

interface EditPostFormProps {
  post: Post;
}

export default function EditPostPage() {

  // todo 전달 받은 id로 조회: sever action으로 대체
  const post: Post = {
    id:"1234",
    title:"제목입니다.",
    content:"애용입니다. ",
    category:"",
    tags:[],
    is_public:false,
  }

  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const [category, setCategory] = useState(post.category);
  const [tags, setTags] = useState(post.tags.join(', '));
  const [isPublic, setIsPublic] = useState(post.is_public);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const router = useRouter();


  // const supabase = createClientComponentClient();

  // const handleUpdate = async () => {
  //   if (!title.trim()) {
  //     alert('제목을 입력해주세요.');
  //     return;
  //   }
  //
  //   setIsSaving(true);
  //
  //   try {
  //     const { error } = await supabase
  //       .from('posts')
  //       .update({
  //         title,
  //         content,
  //         category,
  //         tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
  //         is_public: isPublic,
  //         updated_at: new Date().toISOString(),
  //       })
  //       .eq('id', post.id);
  //
  //     if (error) throw error;
  //
  //     alert('게시물이 수정되었습니다!');
  //     router.push(`/posts/${post.id}`);
  //     router.refresh();
  //   } catch (error) {
  //     console.error('게시물 수정 실패:', error);
  //     alert('게시물 수정에 실패했습니다.');
  //   } finally {
  //     setIsSaving(false);
  //   }
  // };

  const handleDelete = async () => {
    if (!confirm('정말로 이 게시물을 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.')) {
      return;
    }

    // setIsDeleting(true);

    // todo server action으로 대체
    // try {
    //   const { error } = await supabase
    //     .from('posts')
    //     .delete()
    //     .eq('id', post.id);
    //
    //   if (error) throw error;
    //
    //   alert('게시물이 삭제되었습니다.');
    //   router.push('/posts');
    //   router.refresh();
    // } catch (error) {
    //   console.error('삭제 실패:', error);
    //   alert('게시물 삭제에 실패했습니다.');
    // } finally {
    //   setIsDeleting(false);
    // }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 - 생성 페이지와 동일한 구조 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => router.push(`/dashboard/posts/${post.id}`)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft size={20} />
              <span className="hidden sm:inline">취소</span>
            </button>

            <h1 className="text-lg font-semibold text-gray-900">
              게시물 수정
            </h1>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
              >
                <Trash2 size={16} />
                <span className="hidden sm:inline">삭제</span>
              </button>
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Eye size={16} />
                <span className="hidden sm:inline">
                  {showPreview ? '편집' : '미리보기'}
                </span>
              </button>
              <button
                onClick={() =>{}}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <Save size={16} />
                {isSaving ? '저장 중...' : '저장'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 - 생성 페이지와 동일한 레이아웃 */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {!showPreview ? (
              <>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="제목을 입력하세요"
                    className="w-full text-3xl font-bold text-gray-900 placeholder-gray-400 outline-none"
                  />
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  {/* initialContent를 전달하여 기존 내용 로드 */}
                  <SimpleEditor
                    initialContent={content}
                    onChange={setContent}
                  />
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 px-6 py-4">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>
                      최종 수정:{/*최종 수정: {new Date(post.updated_at || post.created_at).toLocaleString('ko-KR')}*/}
                    </span>
                    <span>{content.replace(/<[^>]*>/g, '').length} 자</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <article>
                  <h1 className="text-4xl font-bold text-gray-900 mb-6">
                    {title}
                  </h1>
                  <div
                    className="prose prose-lg max-w-none"
                    dangerouslySetInnerHTML={{ __html: content }}
                  />
                </article>
              </div>
            )}
          </div>

          {/* 설정 패널 - 생성 페이지와 동일 */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">
                게시 설정
              </h3>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    카테고리
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="general">일반</option>
                    <option value="dev">개발</option>
                    <option value="design">디자인</option>
                    <option value="life">일상</option>
                    <option value="other">기타</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    태그
                  </label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="React, Next.js, Supabase"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {tags && (
                  <div className="flex flex-wrap gap-2">
                    {tags.split(',').map((tag, index) => {
                      const trimmedTag = tag.trim();
                      return trimmedTag ? (
                        <span
                          key={index}
                          className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full"
                        >
                          #{trimmedTag}
                        </span>
                      ) : null;
                    })}
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="public"
                      checked={isPublic}
                      onChange={(e) => setIsPublic(e.target.checked)}
                      className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <label
                        htmlFor="public"
                        className="text-sm font-medium text-gray-700 cursor-pointer"
                      >
                        공개 게시물
                      </label>
                      <p className="mt-1 text-xs text-gray-500">
                        체크 해제 시 나만 볼 수 있습니다
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
