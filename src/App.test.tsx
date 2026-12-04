import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from './App';

describe('Développeur WinXP Portfolio SPA', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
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

    // Compte invité : aucun mot de passe ne fonctionne
    fireEvent.click(screen.getByText('Invité'));
    fireEvent.change(screen.getByPlaceholderText('Mot de passe...'), {
      target: { value: '1000tiplat' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Valider le mot de passe' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Mot de passe incorrect/i);
    expect(screen.queryByRole('button', { name: /Mot de passe oublié/i })).not.toBeInTheDocument();

    // Bouton d'arrêt présent à la place du badge
    expect(screen.getByRole('button', { name: "Arrêter l'ordinateur" })).toBeInTheDocument();

    // Retour au compte principal
    fireEvent.click(screen.getByText('Sylvain Lyve'));
    const forgotBtn = screen.getByRole('button', { name: /Mot de passe oublié/i });
    fireEvent.click(forgotBtn);

    expect(
      await screen.findByText('Quel moteur équipe la Gumpert Apollo ?'),
    ).toBeInTheDocument();

    const answerInput = screen.getByPlaceholderText('Saisissez votre réponse...');
    fireEvent.change(answerInput, { target: { value: 'v8 biturbo a 90 audi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Déverrouiller' }));

    // Animation « bienvenue » puis bureau
    expect(await screen.findByText('bienvenue')).toBeInTheDocument();
    await waitFor(
      () => {
        expect(screen.getByRole('button', { name: 'Menu Démarrer' })).toBeInTheDocument();
      },
      { timeout: 5000 },
    );

    // Calendrier et volume dans la zone de notification
    fireEvent.click(screen.getByRole('button', { name: /afficher le calendrier/i }));
    expect(screen.getByRole('dialog', { name: 'Calendrier' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Volume' }));
    const slider = screen.getByRole('slider', { name: 'Volume principal' });
    fireEvent.change(slider, { target: { value: '30' } });
    expect(JSON.parse(localStorage.getItem('sylvain_winxp_sound_settings')!).volume).toBeCloseTo(0.3);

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
  }, 15_000);
});
