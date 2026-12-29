/**
 * @fileoverview SudobilityAppWithFirebaseAuth hands the app's `queryClient`
 * to the query provider (instead of the built-in default) and its
 * `baseUrl` / `testMode` to the default ApiProvider — the props it shares
 * with the React Native wrapper.
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { QueryClient, useQueryClient } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import i18next from 'i18next';

vi.mock('@sudobility/auth_lib', () => ({
  initializeFirebaseAuth: vi.fn(),
  getFirebaseAuth: () => null,
}));
vi.mock('@sudobility/di_web', () => ({ InfoBanner: () => null }));
vi.mock('@sudobility/di/web', () => ({
  getNetworkService: () => ({
    isOnline: () => true,
    addOnlineListener: () => () => {},
    addOfflineListener: () => () => {},
  }),
  getFirebaseService: () => null,
}));
vi.mock('@sudobility/components/devops', () => ({
  NetworkProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
vi.mock('../components/api', () => ({
  ApiProvider: ({
    children,
    baseUrl,
    testMode,
  }: {
    children: ReactNode;
    baseUrl?: string;
    testMode?: boolean;
  }) => (
    <>
      <span>{`api=${baseUrl} test=${testMode}`}</span>
      {children}
    </>
  ),
}));

import { SudobilityAppWithFirebaseAuth } from '../components/app/SudobilityAppWithFirebaseAuth';

const i18n = i18next.createInstance();
void i18n.init({ lng: 'en', resources: {} });

const Auth = ({ children }: { children: ReactNode }) => <>{children}</>;
const Router = ({ children }: { children: ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
);

describe('SudobilityAppWithFirebaseAuth shared props', () => {
  it('uses the given queryClient and passes baseUrl/testMode to ApiProvider', async () => {
    const queryClient = new QueryClient();
    let seen: QueryClient | null = null;
    function Probe() {
      seen = useQueryClient();
      return <span>content</span>;
    }
    render(
      <SudobilityAppWithFirebaseAuth
        i18n={i18n}
        AuthProviderWrapper={Auth}
        RouterWrapper={Router}
        queryClient={queryClient}
        baseUrl='https://api.example'
        testMode
        showInfoBanner={false}
      >
        <Probe />
      </SudobilityAppWithFirebaseAuth>
    );
    expect(await screen.findByText('content')).toBeTruthy();
    expect(screen.getByText('api=https://api.example test=true')).toBeTruthy();
    expect(seen).toBe(queryClient);
  });
});
