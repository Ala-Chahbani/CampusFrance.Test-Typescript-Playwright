import test, { expect, Page } from "@playwright/test";
import { baseURL } from "../../../global-test-vars";
import donneesEtudiants from "../../../../test-data/gestion-compte/creation/etudiant-data.json";
import valeursAttenduesEtudiants from "../../../../test-data/gestion-compte/creation/etudiant-expected.json";

const renseignementFormulaire = async (page: Page, utilisateur: any) => {
    // renseignement d'email, mdp, confirmation mdp, civilite, nom, prénom
    await page.locator('.username').fill(utilisateur.email);
    await page.getByRole('textbox', { name: 'Mon mot de passe' }).fill(utilisateur.motDePasse);
    await page.getByRole('textbox', { name: 'Confirmer le mot de passe' }).fill(utilisateur.confirmationMotDePasse);
    await page.getByText(utilisateur.civilite, { exact: true }).check();
    await page.getByRole('textbox', { name: 'Nom*', exact: true }).fill(utilisateur.nom);
    await page.getByRole('textbox', { name: 'Prénom' }).fill(utilisateur.prenom);

    // renseignement de pays de résidence
    const champPaysResidence = page.getByRole('textbox', { name: 'Pays de résidence' });
    await champPaysResidence.click();
    await champPaysResidence.press('Backspace');
    await champPaysResidence.pressSequentially(utilisateur.paysResidence);
    await champPaysResidence.press('Enter');

    // ajout de champ de pays de naissance si nécessaire
    for(let i=1; i < utilisateur.paysNationalite.length; i++) {
        await page.getByRole('button', { name: 'Ajouter un autre élément' }).click();
        await page.getByRole('textbox', { name: `Pays de nationalité (valeur ${i+1})`}).waitFor();
    }

    // renseignement des champs de pays de nationalite
    for(let i = 0; i < utilisateur.paysNationalite.length; i++) {
        const pays: string = utilisateur.paysNationalite[i];
        const champPaysNationalite = page.getByRole('textbox', { name: `Pays de nationalité (valeur ${i+1})`});
        await champPaysNationalite.click();
        await champPaysNationalite.fill(pays);
        // attendre l'apparition des options avant de sélectionner la première
        await page.locator(`xpath=/html/body/ul[${i+1}]/li[1]/a`).waitFor();
        await champPaysNationalite.press('ArrowDown', { delay: 500 });
        await champPaysNationalite.press('Enter');
    }

    // renseignement de code postal, ville, telephone
    await page.getByRole('textbox', { name: 'Code postal' }).fill(utilisateur.codePostal);
    await page.getByRole('textbox', { name: 'Ville' }).fill(utilisateur.ville);
    await page.getByRole('textbox', { name: 'Téléphone' }).fill(utilisateur.telephone);

    // cas d'étudiant
    if(utilisateur.profession == "etudiant") {
        // check du champ d'étudiant
        await page.locator('#edit-field-publics-cibles').getByText('Étudiants').check();

        // renseignement du domaine d'étude
        const champDomaineEtude = page.getByRole('textbox', { name: "Domaine d'études" });
        await champDomaineEtude.click();
        await champDomaineEtude.press('Backspace');
        await champDomaineEtude.pressSequentially(utilisateur.domaineEtude);
        await champDomaineEtude.press('Enter');

        // renseignement du niveau d'étude
        const champNiveauEtude = page.getByRole('textbox', { name: "Niveau(x) d'étude" });
        await champNiveauEtude.click();
        await champNiveauEtude.press('Backspace');
        await champNiveauEtude.pressSequentially(utilisateur.niveauEtude);
        await champNiveauEtude.press('Enter');
    }
    
    // renseignement du consentement au traitement de données
    if(utilisateur.consentementTraitementDonnees)
        await page.getByText('J’accepte que mes données').check();
}

test.describe("Création d'étudiant", () => {
    test("renseignement d'étudiant mathématiques en licence 3", async ({ page }) => {
        await page.goto(baseURL);
        await renseignementFormulaire(page, donneesEtudiants[0])

        await expect(page.locator('#edit-submit')).toContainText('Créer un compte');
        await expect(page.locator('#edit-field-publics-cibles').getByText('Étudiants')).toBeChecked();
        await expect(page.locator('//*[@id=\"edit-field-domaine-etudes-wrapper\"]/div/div/div[1]/div')).toHaveText(valeursAttenduesEtudiants[0].domaineEtude);
        await expect(page.locator('//*[@id=\"edit-field-niveaux-etude-wrapper\"]/div/div/div[1]/div')).toHaveText(valeursAttenduesEtudiants[0].niveauEtude);
    });

    test("renseignement d'étudiant sciences économiques et politiques en master 2", async ({ page }) => {
        await page.goto(baseURL);
        await renseignementFormulaire(page, donneesEtudiants[1])
        await expect(page.locator('#edit-submit')).toContainText('Créer un compte');
        await expect(page.locator('#edit-field-publics-cibles').getByText('Étudiants')).toBeChecked();
        await expect(page.locator('//*[@id=\"edit-field-domaine-etudes-wrapper\"]/div/div/div[1]/div')).toHaveText(valeursAttenduesEtudiants[1].domaineEtude);
        await expect(page.locator('//*[@id=\"edit-field-niveaux-etude-wrapper\"]/div/div/div[1]/div')).toHaveText(valeursAttenduesEtudiants[1].niveauEtude);
    });
});

