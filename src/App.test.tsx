import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from './App';

describe('Sylvain WinXP Portfolio SPA', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          text: () => Promise.resolve('Contenu de test'),
        } as Response),
      ),
    );
  });

  it('protects desktop behind login screen and unlocks via secret question', async () => {
    render(<App />);

    expect(screen.getAllByText('Sylvain').length).toBeGreaterThanOrEqual(1);
    const forgotBtn = screen.getByRole('button', { name: /Mot de passe oublié/i });
    fireEvent.click(forgotBtn);

    expect(
      await screen.findByText('Quel moteur équipe la Gumpert Apollo ?'),
    ).toBeInTheDocument();

    const answerInput = screen.getByPlaceholderText('Saisissez votre réponse...');
    fireEvent.change(answerInput, { target: { value: 'v8 biturbo a 90 audi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Déverrouiller' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Menu Démarrer' })).toBeInTheDocument();
    });

    expect(screen.getByText('motivation.txt')).toBeInTheDocument();
    expect(screen.getByText('curriculum_vitae.pdf')).toBeInTheDocument();
    expect(screen.getByText('Internet Explorer')).toBeInTheDocument();
    expect(screen.getByText('keep-pushing.exe')).toBeInTheDocument();
    expect(screen.getByText('Credits.txt')).toBeInTheDocument();

    // Ouvre keep-pushing.exe via double-clic
    fireEvent.doubleClick(screen.getByText('keep-pushing.exe'));
    expect(
      screen.getByText("Cet exécutable est prêt pour accueillir un futur easter egg."),
    ).toBeInTheDocument();

    // Ouvre Internet Explorer et vérifie le favori YouTube
    fireEvent.doubleClick(screen.getByText('Internet Explorer'));
    expect(
      screen.getByText(/Microsoft Internet Explorer — Accueil/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText('https://www.youtube.com/channel/UCB9gfNOymNLIm5J8lf4MhtA'),
    ).toBeInTheDocument();
  });
});
