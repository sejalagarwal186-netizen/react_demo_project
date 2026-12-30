# Deploy the catalogue app to Azure with GitHub Actions

Azure App Service hosts the React frontend and the Node.js server that provides `/api/products` and `/api/tickets`. The ticket API is unauthenticated, so use demo data for this deployment.

## 1. Read the workflow

Open the [deployment workflow](.github/workflows/deploy-azure.yml) in your editor.

- `workflow_dispatch` adds the **Run workflow** button in GitHub. The workflow starts when you use that button.
- `npm ci` installs the versions in `package-lock.json`. The next commands run ESLint and build the React site into `dist`.
- The ZIP step packages `dist`, the Node.js server, the seed data, and the runtime dependencies. Azure needs these files to serve the site and its API.
- `azure/webapps-deploy@v3` uploads the ZIP to Azure when you check **Publish to Azure after the build passes**. The checkbox is off by default so you can try a build first.

## 2. Push the workflow to GitHub

Run these commands from the `catalogue-app-new` project folder once you have reviewed the workflow.

```powershell
Set-Location 'C:\Users\Admin\Desktop\REACTJS PROJECT\catalogue-app-new'
git add -- .github/workflows/deploy-azure.yml AZURE-DEPLOYMENT.md
git commit -m "Add manual Azure deployment workflow"
git push origin main
```

If `main` requires a pull request, push your commit to a new branch and merge the pull request first. The workflow appears in **Actions** after the file reaches the default branch. [GitHub repository](https://github.com/sejalagarwal186-netizen/react_demo_project) · [GitHub Docs — Run a workflow manually](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)

## 3. Create or configure your Azure Web App

1. Open the [Azure portal](https://portal.azure.com/), search for **App Services**, and select **Create → Web App**. If you already have a Linux App Service for this project, open it instead and confirm its runtime and settings below.
2. Select your subscription and resource group. Enter an available app name, choose **Code**, **Node 24 LTS**, **Linux**, and a region. Choose **Free F1** if it is offered for your setup. Review the price before creating a paid plan.
3. On the **Deployment** tab, leave GitHub continuous deployment disabled because you will add the workflow yourself. Select **Review + create → Create**. [Microsoft Learn — Create a Node.js Web App](https://learn.microsoft.com/en-us/azure/app-service/quickstart-nodejs)
4. Open the Web App. Under **Settings → Configuration → Stack settings**, set **Startup Command** to `npm start` and save. [Microsoft Learn — Configure Node.js](https://learn.microsoft.com/en-us/azure/app-service/configure-language-nodejs?pivots=platform-linux)
5. Under **Settings → Environment variables → App settings**, add `SCM_DO_BUILD_DURING_DEPLOYMENT` with value `false` and `WEBSITE_WEBDEPLOY_USE_SCM` with value `true`. Apply the changes. GitHub Actions builds the ZIP before uploading it. [Microsoft Learn — ZIP deployment](https://learn.microsoft.com/en-us/azure/app-service/deploy-zip) · [Azure Web Apps Deploy action](https://github.com/Azure/webapps-deploy)

## 4. Add the Azure credentials and app name to GitHub

1. In the Web App, open **Settings → Configuration → General settings**, turn on **SCM Basic Auth Publishing Credentials**, and save. From **Overview**, select **Download publish profile** or **Get publish profile**. This workflow uses the app's publish profile. [Microsoft Learn — Get a publish profile](https://learn.microsoft.com/en-us/visualstudio/azure/how-to-get-publish-profile-from-azure-app-service)
2. In your GitHub repository, go to **Settings → Secrets and variables → Actions → Secrets → New repository secret**. Name it `AZURE_WEBAPP_PUBLISH_PROFILE` and paste the entire contents of the downloaded `.PublishSettings` file. Keep the file and its contents out of Git. [Repository Actions settings](https://github.com/sejalagarwal186-netizen/react_demo_project/settings/secrets/actions) · [GitHub Docs — Actions secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)
3. On the **Variables** tab of the same page, select **New repository variable**. Set the name to `AZURE_WEBAPP_NAME` and the value to the exact Azure Web App name, for example `catalogue-app-new-demo`. Enter the app name alone. [GitHub Docs — Configuration variables](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables)

## 5. Run the workflow yourself

1. Open **Actions → Catalogue Azure deployment → Run workflow** and choose `main`. For a practice run, leave **Publish to Azure after the build passes** unchecked and start the run. You can do this before setting up Azure. Open the run to see whether the build and ZIP steps passed. The deploy step should show as skipped. [GitHub Docs — Run a workflow manually](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)
2. When you are ready to deploy, start another run on `main` with **Publish to Azure after the build passes** checked.
3. When the deploy step turns green, open the Web App's **Overview** in Azure and visit its **Default domain**. Check that the catalogue shows products. Open `/itdesk`, create a test ticket, and refresh to confirm it was saved.

If a run fails, open it from the **Actions** tab and expand the failed step. For an authentication failure, check that SCM Basic Auth is enabled and that the GitHub secret contains the full publish profile for the app named in `AZURE_WEBAPP_NAME`. If the deployment succeeds but the site fails to start, check the startup command, Node version, and the Web App's **Log stream**. [Microsoft Learn — App Service logs](https://learn.microsoft.com/en-us/azure/app-service/troubleshoot-diagnostic-logs)
