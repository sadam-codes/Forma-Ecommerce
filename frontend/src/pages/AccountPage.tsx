import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { Navigate } from "react-router-dom";
import { StoreLayout } from "../components/StoreLayout";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../api/axios";
import { authApi } from "../api/auth";
import type { User } from "../types/auth";
import { SignOutButton } from '../components/SignOutButton';

export function AccountPage() {
  const { user } = useAuth();
  const notify = useToast();
  const [users, setUsers] = useState<User[] | null>(null);
  const [loading, setLoading] = useState(false);
  if (!user) return <Navigate to="/login" replace />;

  async function loadUsers() {
    setLoading(true);
    try {
      setUsers(await authApi.users());
      notify(
        "success",
        "Members updated",
        "The latest members are ready to view.",
      );
    } catch (error) {
      notify("error", "Could not load members", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <StoreLayout>
      <div className="w-full max-w-[410px] mx-auto my-9">
        <div className="auth-eyebrow">
          <span className="text-[9px] leading-relaxed font-semibold tracking-[1.6px] text-muted">
            YOUR LITTLE CORNER OF FORMA
          </span>
          <ShieldCheck size={19} />
        </div>
        <div className="mt-9 mb-6 inline-flex items-center gap-2 text-[8px] tracking-wider text-[#718365]">
          <CheckCircle2 size={15} /> YOU’RE RIGHT WHERE YOU BELONG
        </div>
        <div className="account-heading">
          <h1>
            Hello,
            <br />
            <em>{user.name.split(" ")[0]}.</em>
          </h1>
          <p>A little space that’s entirely yours. Welcome home.</p>
        </div>
        <div className="mt-7 mb-5 overflow-hidden rounded-lg border border-[#dce1d2] bg-[#fcfcf7]">
          <div className="flex items-center gap-3 px-4 py-5 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-col [&>div]:gap-1 [&_strong]:text-xs [&_strong]:font-medium [&_strong]:wrap-anywhere [&>div>span]:text-[10px] [&>div>span]:wrap-anywhere [&>div>span]:text-[#898f7e]">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#e7ecdf] font-[Georgia] text-2xl text-[#637459]">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
            <span className="ml-auto shrink-0 rounded bg-[#eef0e5] px-2 py-1 text-[8px] text-[#6e7b5c] capitalize">
              {user.role === "admin" ? "Admin" : "Member"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-[#e4e7dc] px-4 py-4 text-[10px] text-[#8a917f] [&>span:last-child]:flex [&>span:last-child]:items-center [&>span:last-child]:gap-1.5 [&>span:last-child]:text-[#5a6d4e]">
            <span>Account status</span>
            <span>
              <span className="inline-block size-1.5 rounded-full bg-[#71896a]" />{" "}
              Active & ready
            </span>
          </div>
        </div>
        {user.role === "admin" && (
          <div>
            <button
              className="flex w-full items-center gap-2 rounded border border-[#dce1d0] bg-[#f0f2e8] p-3.5 text-[11px] text-[#5c7050] hover:bg-[#e8edde] [&>svg:last-child]:ml-auto"
              onClick={loadUsers}
              disabled={loading}
            >
              {loading ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin motion-reduce:animate-none"
                />
              ) : (
                <UsersRound size={17} />
              )}{" "}
              {users ? "Refresh members" : "View all members"}
              {users ? <RefreshCw size={15} /> : <ArrowRight size={17} />}
            </button>
            {users && (
              <div className="mt-4 max-h-60 overflow-y-auto" aria-live="polite">
                <div className="flex items-center justify-between pb-2.5 text-[8px] tracking-wider text-[#8a947f] [&>span]:tracking-normal">
                  FORMA COMMUNITY <span>{users.length} members</span>
                </div>
                {users.length === 0 ? (
                  <p className="py-3 text-[11px] text-[#89917e]">
                    No members yet.
                  </p>
                ) : (
                  users.map((member) => (
                    <div
                      className="flex items-center gap-2.5 border-t border-[#e4e7dc] py-3 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-col [&>div]:gap-1 [&_strong]:text-[10px] [&_strong]:font-medium [&_strong]:wrap-anywhere [&>div>span]:text-[9px] [&>div>span]:wrap-anywhere [&>div>span]:text-[#898f7e]"
                      key={member.id}
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e7ecdf] font-[Georgia] text-lg text-[#637459]">
                        {member.name.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <strong>{member.name}</strong>
                        <span>{member.email}</span>
                      </div>
                      <span className="ml-auto shrink-0 rounded bg-[#eef0e5] px-2 py-1 text-[8px] text-[#6e7b5c] capitalize">
                        {member.role}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
        <SignOutButton />
        <div className="auth-footer-note">
          <span className="h-px flex-1 bg-[#e2e5d9]" />
          <span>GOOD TO HAVE YOU HERE</span>
          <span className="h-px flex-1 bg-[#e2e5d9]" />
        </div>
      </div>
    </StoreLayout>
  );
}
