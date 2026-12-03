import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from './App';

describe('Développeur WinXP Portfolio SPA', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          text: () => Promise.resolve('Contenu de test'),
          arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
        } as Response),
      ),
    );
  });

  it('protects desktop behind login screen, unlocks via secret question, and supports taskbar close + IE Google fallback', async () => {
    render(<App />);

    expect(screen.getAllByText('Développeur').length).toBeGreaterThanOrEqual(1);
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
    expect(screen.getByText('GitHub')).toBeInTheDocument();
    expect(screen.getByText('LinkedIn')).toBeInTheDocument();

    // Vérifie les icônes du system tray (Wi-Fi, Volume, etc.)
    expect(screen.getByRole('button', { name: 'Réseau sans fil' })).toBeInTheDocument();

    // Ouvre keep-pushing.exe via double-clic puis ferme depuis la barre des tâches
    fireEvent.doubleClick(screen.getByText('keep-pushing.exe'));
    expect(
      screen.getByText("Cet exécutable est prêt pour accueillir un futur easter egg."),
    ).toBeInTheDocument();

    const taskbarCloseBtns = screen.getAllByRole('button', { name: 'Fermer keep-pushing.exe' });
    expect(taskbarCloseBtns.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(taskbarCloseBtns[taskbarCloseBtns.length - 1]);
    expect(
      screen.queryByText("Cet exécutable est prêt pour accueillir un futur easter egg."),
    ).not.toBeInTheDocument();

    // Ouvre Internet Explorer et vérifie le favori YouTube + navigation Google
    fireEvent.doubleClick(screen.getByText('Internet Explorer'));
    expect(
      screen.getByText(/Microsoft Internet Explorer — Accueil/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText('https://www.youtube.com/channel/UCB9gfNOymNLIm5J8lf4MhtA'),
    ).toBeInTheDocument();

    const addressInput = screen.getByLabelText("Barre d'adresse Internet Explorer");
    fireEvent.change(addressInput, { target: { value: 'https://google.com' } });
    fireEvent.submit(addressInput.closest('form')!);
    expect(
      screen.getByText(/Google bloque l’affichage en cadre intégré/i),
    ).toBeInTheDocument();
  });
});
