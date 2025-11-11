'use client';

import { useSession, signOut } from 'next-auth/react';
import { redirect } from 'next/navigation';
import TodoList from '../../components/todolist';

export default function AdminPage() {
  const { data: session, status } = useSession({
    required: true,
    onUnauthenticated() {
      redirect('/signIn?callbackUrl=/admin');
    },
  });

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/signIn' });
  };

  if (status === 'loading') {
    return <div className="p-4">Loading...</div>;
  }

  if (!session?.user) {
    return <div className="p-4">Please sign in to access the admin dashboard.</div>;
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {session.user.name || 'User'}!</h1>
          <p className="text-gray-600">User ID: {session.user.id}</p>
        </div>
        <button
          onClick={handleSignOut}
          className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
        >
          Sign Out
        </button>
      </div>
      
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Your Tasks</h2>
        <TodoList />
      </div>
    </div>
  );
}