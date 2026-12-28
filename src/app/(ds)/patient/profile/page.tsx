'use client';

import { MyDataLink, AppearanceCard } from '@/components/patient/MyDataLink';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Pencil } from 'lucide-react';
import { useAuthHooks } from '@/hooks/useAuth';
import api from '@/lib/api/api';
import { Button } from '@/components/ui/Button';
import { Input as UiInput } from '@/components/ui/input';
import { Textarea as UiTextarea } from '@/components/ui/textarea';
import { ErrorState, Loading, Notice, PageHeader, Section, StatusBadge, errorText, formatDate } from '@/components/dashboard/common';
import { DistrictSelect } from '@/components/ui/DistrictSelect';
import { PROVINCE_LABELS, canonicalDistrict, provinceOf } from '@/lib/rwanda-locations';
import { useT } from '@/i18n/I18nProvider';
import { formatDateTime } from '@/i18n/format';
import text from '@/i18n/messages/patientProfile';
import common from '@/i18n/messages/common';

type Key = keyof typeof text.en;
const PROVINCE_KEY: Record<string, Key> = {
  kigali: 'provinceKigali',
  northern: 'provinceNorthern',
  southern: 'provinceSouthern',
  eastern: 'provinceEastern',
  western: 'provinceWestern',
};
const USER_TYPE_KEY: Record<string, Key> = { patient: 'typePatient', doctor: 'typeDoctor', admin: 'typeAdmin' };
const GENDERS: { value: string; label: Key }[] = [
  { value: 'male', label: 'genderMale' },
  { value: 'female', label: 'genderFemale' },
  { value: 'other', label: 'genderOther' },
];
const inputClass = 'h-11';

interface Profile {
  userId: string;
  email: string;
  phoneNumber: string;
  userType: 'patient' | 'admin' | 'doctor';
  accountStatus: 'active' | 'inactive' | 'pending';
  emailVerified: boolean | null;
  phoneVerified: boolean | null;
  createdAt: string;
  updatedAt: string;
  lastLogin: string | null;
  profile: {
    firstName: string;
    lastName: string;
    dateOfBirth?: string | null;
    gender?: string | null;
    address?: string | null;
    // Rwanda: district from the official list; sector, cell and village as written.
    location?: { province: string | null; district: string | null; sector: string | null; cell: string | null; village: string | null } | null;
  };
}

type LocationForm = { district: string; sector: string; cell: string; village: string };
const toLocationForm = (p?: Profile['profile'] | null): LocationForm => ({
  district: p?.location?.district ?? '',
  sector: p?.location?.sector ?? '',
  cell: p?.location?.cell ?? '',
  village: p?.location?.village ?? '',
});

interface UpdateProfile {
  profile: {
    firstName: string;
    lastName: string;
    dateOfBirth?: string;
    gender?: string;
    address?: string;
  };
  phoneNumber?: string;
}

export default function ProfilePage() {
  const t = useT(text);
  const tc = useT(common);
  const { user, setUser } = useAuthHooks();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [nameErrors, setNameErrors] = useState<{ firstName?: boolean; lastName?: boolean }>({});
  const [success, setSuccess] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loc, setLoc] = useState<LocationForm>(toLocationForm(null));

  const [updateData, setUpdateData] = useState<UpdateProfile>({
    profile: {
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      gender: '',
      address: '',
    },
    phoneNumber: '',
  });

  const fetchProfile = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    setLoadError(null);
    try {
      const response = await api.get('/users/profile');
      let fetchedProfile: Profile | null = null;

      if (response.data) {
        if (response.data.data) {
          fetchedProfile = response.data.data;
        } else if (response.data.userId || response.data.email) {
          fetchedProfile = response.data;
        }
      }

      if (fetchedProfile && fetchedProfile.profile) {
        setProfile(fetchedProfile);
        setLoc(toLocationForm(fetchedProfile.profile));
        setUpdateData({
          profile: {
            firstName: fetchedProfile.profile.firstName || '',
            lastName: fetchedProfile.profile.lastName || '',
            dateOfBirth: fetchedProfile.profile.dateOfBirth || '',
            gender: fetchedProfile.profile.gender || '',
            address: fetchedProfile.profile.address || '',
          },
          phoneNumber: fetchedProfile.phoneNumber || '',
        });
      } else if (fetchedProfile) {
        setProfile(fetchedProfile);
        setUpdateData(prev => ({
          ...prev,
          phoneNumber: fetchedProfile.phoneNumber || '',
        }));
        setError(t('detailsMissing'));
      } else {
        setLoadError(true);
      }
    } catch (err: unknown) {
      setLoadError(err ?? true);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- load once per signed-in user, not again when the language changes
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing = { firstName: !updateData.profile.firstName.trim(), lastName: !updateData.profile.lastName.trim() };
    setNameErrors(missing);
    if (missing.firstName || missing.lastName) return;
    setUpdating(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await api.put('/users/profile', {
        firstName: updateData.profile.firstName,
        lastName: updateData.profile.lastName,
        phoneNumber: updateData.phoneNumber,
        dateOfBirth: updateData.profile.dateOfBirth || null,
        gender: updateData.profile.gender || null,
        address: updateData.profile.address?.trim() || null,
        location: {
          district: canonicalDistrict(loc.district),
          sector: loc.sector.trim() || null,
          cell: loc.cell.trim() || null,
          village: loc.village.trim() || null,
        },
      });
      let updatedProfile: Profile | null = null;

      if (response.data) {
        if (response.data.data) {
          updatedProfile = response.data.data;
        } else if (response.data.userId || response.data.email) {
          updatedProfile = response.data;
        }
      }

      if (updatedProfile) {
        const savedProfile: Profile = {
          ...updatedProfile,
          profile: {
            ...updatedProfile.profile,
            location: {
              province: provinceOf(loc.district),
              district: canonicalDistrict(loc.district),
              sector: loc.sector.trim() || null,
              cell: loc.cell.trim() || null,
              village: loc.village.trim() || null,
            },
          },
        };
        setProfile(savedProfile);
        setUpdateData((current) => ({
          ...current,
          profile: {
            ...current.profile,
            firstName: savedProfile.profile?.firstName ?? current.profile.firstName,
            lastName: savedProfile.profile?.lastName ?? current.profile.lastName,
            dateOfBirth: savedProfile.profile?.dateOfBirth ?? '',
            gender: savedProfile.profile?.gender ?? '',
            address: savedProfile.profile?.address ?? '',
          },
          phoneNumber: savedProfile.phoneNumber ?? current.phoneNumber,
        }));
        if (user) {
          setUser({
            ...user,
            email: savedProfile.email,
            phoneNumber: savedProfile.phoneNumber,
            profile: {
              ...user.profile,
              firstName: savedProfile.profile?.firstName ?? user.profile.firstName,
              lastName: savedProfile.profile?.lastName ?? user.profile.lastName,
            },
          });
        }
        setSuccess(t('updated'));
        setIsEditing(false);
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err: unknown) {
      setError(errorText(err, t('updateFailed')));
    } finally {
      setUpdating(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (name === 'phoneNumber') {
      setUpdateData({ ...updateData, phoneNumber: value });
    } else {
      setUpdateData({
        ...updateData,
        profile: {
          ...updateData.profile,
          [name]: value,
        },
      });
    }
  };

  const handleCancelEdit = () => {
    setLoc(toLocationForm(profile?.profile));
    if (profile && profile.profile) {
      setUpdateData({
        profile: {
          firstName: profile.profile.firstName || '',
          lastName: profile.profile.lastName || '',
          dateOfBirth: profile.profile.dateOfBirth || '',
          gender: profile.profile.gender || '',
          address: profile.profile.address || '',
        },
        phoneNumber: profile.phoneNumber || '',
      });
    } else if (profile) {
      setUpdateData(prev => ({
        ...prev,
        phoneNumber: profile.phoneNumber || '',
      }));
    }
    setIsEditing(false);
    setNameErrors({});
    setError(null);
    setSuccess(null);
  };

  const initials = useMemo(() => {
    const f = profile?.profile?.firstName?.[0] ?? '';
    const l = profile?.profile?.lastName?.[0] ?? '';
    return (f + l || 'U').toUpperCase();
  }, [profile]);

  if (!user) {
    return <Notice>{t('signInToView')}</Notice>;
  }

  const genderText = (g?: string | null) => {
    const o = GENDERS.find((x) => x.value === (g ?? '').toLowerCase());
    return o ? t(o.label) : g ?? null;
  };
  const provinceText = (district?: string | null) => {
    const p = provinceOf(district);
    return p ? (PROVINCE_KEY[p] ? t(PROVINCE_KEY[p]) : PROVINCE_LABELS[p]) : null;
  };

  const fullName = [profile?.profile?.firstName, profile?.profile?.lastName].filter(Boolean).join(' ');

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          !isEditing ? (
            <Button size="lg" onClick={() => setIsEditing(true)} disabled={!profile}>
              <Pencil aria-hidden /> {t('editProfile')}
            </Button>
          ) : (
            <>
              <Button type="button" size="lg" variant="outline" onClick={handleCancelEdit}>
                {tc('cancel')}
              </Button>
              <Button type="submit" size="lg" form="profile-edit-form" disabled={updating}>
                {updating ? tc('saving') : t('saveChanges')}
              </Button>
            </>
          )
        }
      />

      <div className="grid gap-3 md:grid-cols-2">
        <MyDataLink />
        <AppearanceCard />
      </div>

      {error && <Notice tone="error">{error}</Notice>}
      {success && <Notice tone="success">{success}</Notice>}

      {loading && !profile ? (
        <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <Loading label={t('loadingProfile')} rows={4} />
        </div>
      ) : !loading && !profile && loadError ? (
        <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
          <ErrorState
            error={loadError === true ? undefined : loadError}
            message={loadError === true ? t('loadFailed') : undefined}
            onRetry={() => fetchProfile()}
          />
        </div>
      ) : null}

      {profile && (
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-brand-50 text-xl font-semibold text-brand-700" aria-hidden>
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-semibold text-slate-900">{fullName || t('yourProfile')}</p>
            <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">{USER_TYPE_KEY[profile.userType] ? t(USER_TYPE_KEY[profile.userType]) : profile.userType}</span>
            <StatusBadge value={profile.accountStatus} />
          </div>
        </div>
      )}

      {profile && !isEditing ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Section title={t('personalInfo')}>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Info label={t('firstName')} value={profile.profile?.firstName} />
              <Info label={t('lastName')} value={profile.profile?.lastName} />
              <Info
                label={t('dateOfBirth')}
                value={profile.profile?.dateOfBirth ? formatDate(profile.profile.dateOfBirth) : null}
              />
              <Info label={t('gender')} value={genderText(profile.profile?.gender)} />
              <Info label={t('district')} value={profile.profile?.location?.district ?? null} />
              <Info label={t('province')} value={provinceText(profile.profile?.location?.district)} />
              <Info label={t('sector')} value={profile.profile?.location?.sector ?? null} />
              <Info label={t('cell')} value={profile.profile?.location?.cell ?? null} />
              <Info label={t('village')} value={profile.profile?.location?.village ?? null} />
              <Info label={t('address')} value={profile.profile?.address} className="sm:col-span-2" />
            </dl>
          </Section>

          <Section title={t('contactAccount')}>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Info label={t('email')} value={profile.email} badge={profile.emailVerified} />
              <Info label={t('phoneNumber')} value={profile.phoneNumber} badge={profile.phoneVerified} />
              <Info label={t('memberSince')} value={formatDate(profile.createdAt)} />
              <Info label={t('lastLogin')} value={profile.lastLogin ? formatDateTime(profile.lastLogin) : tc('never')} />
            </dl>
          </Section>
        </div>
      ) : profile && isEditing ? (
        <form id="profile-edit-form" onSubmit={handleUpdateProfile} className="space-y-6" noValidate>
          <Section title={t('editProfile')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('firstName')} error={nameErrors.firstName ? t('firstNameRequired') : undefined} id="profile-firstName">
                <UiInput
                  id="profile-firstName"
                  className={inputClass}
                  name="firstName"
                  autoComplete="given-name"
                  value={updateData.profile.firstName}
                  onChange={handleInputChange}
                  required
                  aria-invalid={nameErrors.firstName || undefined}
                  aria-describedby={nameErrors.firstName ? 'profile-firstName-error' : undefined}
                />
              </Field>
              <Field label={t('lastName')} error={nameErrors.lastName ? t('lastNameRequired') : undefined} id="profile-lastName">
                <UiInput
                  id="profile-lastName"
                  className={inputClass}
                  name="lastName"
                  autoComplete="family-name"
                  value={updateData.profile.lastName}
                  onChange={handleInputChange}
                  required
                  aria-invalid={nameErrors.lastName || undefined}
                  aria-describedby={nameErrors.lastName ? 'profile-lastName-error' : undefined}
                />
              </Field>
              <Field label={t('dateOfBirth')} id="profile-dob">
                <UiInput id="profile-dob" className={inputClass} type="date" name="dateOfBirth" value={updateData.profile.dateOfBirth} onChange={handleInputChange} />
              </Field>
              <Field label={t('gender')} id="profile-gender">
                <select
                  id="profile-gender"
                  name="gender"
                  value={updateData.profile.gender}
                  onChange={handleInputChange}
                  className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20"
                >
                  <option value="">{t('genderSelect')}</option>
                  {GENDERS.map((g) => (
                    <option key={g.value} value={g.value}>{t(g.label)}</option>
                  ))}
                </select>
              </Field>
              <Field label={t('phoneNumber')} id="profile-phone">
                <UiInput id="profile-phone" className={inputClass} type="tel" inputMode="tel" autoComplete="tel" placeholder={t('phonePlaceholder')} name="phoneNumber" value={updateData.phoneNumber} onChange={handleInputChange} />
              </Field>
              <Field label={t('district')} id="profile-district">
                <DistrictSelect id="profile-district" className={inputClass} value={loc.district} onChange={(d) => setLoc((s) => ({ ...s, district: d ?? '' }))} emptyLabel={tc('notSet')} />
              </Field>
              <Field label={t('sectorLabel')} id="profile-sector">
                <UiInput id="profile-sector" className={inputClass} value={loc.sector} onChange={(e) => setLoc((s) => ({ ...s, sector: e.target.value }))} maxLength={100} />
              </Field>
              <Field label={t('cellLabel')} id="profile-cell">
                <UiInput id="profile-cell" className={inputClass} value={loc.cell} onChange={(e) => setLoc((s) => ({ ...s, cell: e.target.value }))} maxLength={100} />
              </Field>
              <Field label={t('villageLabel')} id="profile-village">
                <UiInput id="profile-village" className={inputClass} value={loc.village} onChange={(e) => setLoc((s) => ({ ...s, village: e.target.value }))} maxLength={100} />
              </Field>
              <div className="sm:col-span-2">
                <Field label={t('addressLabel')} id="profile-address">
                  <UiTextarea id="profile-address" name="address" value={updateData.profile.address} onChange={handleInputChange} rows={3} />
                </Field>
              </div>
            </div>
          </Section>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" size="lg" variant="outline" onClick={handleCancelEdit}>
              {tc('cancel')}
            </Button>
            <Button type="submit" size="lg" disabled={updating}>
              {updating ? tc('saving') : t('saveChanges')}
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}

/* ---------- UI atoms ---------- */

const Field = ({ label, children, id, error }: { label: string; children: React.ReactNode; id: string; error?: string }) => (
  <div className="grid gap-1.5">
    <label htmlFor={id} className="text-sm font-medium text-slate-700">{label}</label>
    {children}
    {error ? <span id={`${id}-error`} className="text-xs text-rose-700">{error}</span> : null}
  </div>
);

function Info({ label, value, badge, className }: { label: string; value?: string | null; badge?: boolean | null; className?: string }) {
  const t = useT(text);
  return (
  <div className={className ? `min-w-0 ${className}` : 'min-w-0'}>
    <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
    <dd className={`mt-1 break-words text-sm font-medium ${value ? 'text-slate-900' : 'text-slate-500'}`}>
      {value || t('notProvided')}
    </dd>
    {badge !== undefined && (
      <dd className="mt-1.5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${badge
            ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
            : 'bg-amber-50 text-amber-700 ring-amber-600/20'
            }`}
        >
          <span className={`size-1.5 rounded-full ${badge ? 'bg-emerald-500' : 'bg-amber-500'}`} aria-hidden />
          {badge ? t('verified') : t('notVerified')}
        </span>
      </dd>
    )}
  </div>
  );
}
