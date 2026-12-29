# Deploy the catalogue app to Azure with GitHub Actions

Azure App Service hosts both the React frontend and the Node.js server that provides `/api/products` and `/api/tickets`. GitHub Actions installs the dependencies, runs ESLint, builds React, and packages the app for Azure. The ticket API is unauthenticated, so use demo data for this deployment.

## 1. Create or configure your Azure Web App

1. Open the [Azure portal](https://portal.azure.com/), search for **App Services**, and select **Create → Web App**. If you already have a Linux App Service for this project, open it instead and confirm its runtime and settings below.
2. Select your subscription and resource group. Enter an available app name, choose **Code**, **Node 24 LTS**, **Linux**, and a region. Choose **Free F1** if it is offered for your setup. Review the price before creating a paid plan.
3. On the **Deployment** tab, leave GitHub continuous deployment disabled because you will add the workflow yourself. Select **Review + create → Create**. [Microsoft Learn — Create a Node.js Web App](https://learn.microsoft.com/en-us/azure/app-service/quickstart-nodejs)
4. Open the Web App. Under **Settings → Configuration → Stack settings**, set **Startup Command** to `npm start` and save. [Microsoft Learn — Configure Node.js](https://learn.microsoft.com/en-us/azure/app-service/configure-language-nodejs?pivots=platform-linux)
5. Under **Settings → Environment variables → App settings**, add `SCM_DO_BUILD_DURING_DEPLOYMENT` with value `false` and `WEBSITE_WEBDEPLOY_USE_SCM` with value `true`. Apply the changes. GitHub Actions builds the ZIP before uploading it. [Microsoft Learn — ZIP deployment](https://learn.microsoft.com/en-us/azure/app-service/deploy-zip) · [Azure Web Apps Deploy action](https://github.com/Azure/webapps-deploy)

## 2. Add the Azure credentials and app name to GitHub

1. In the Web App, open **Settings → Configuration → General settings**, turn on **SCM Basic Auth Publishing Credentials**, and save. From **Overview**, select **Download publish profile** or **Get publish profile**. This workflow uses the app's publish profile. [Microsoft Learn — Get a publish profile](https://learn.microsoft.com/en-us/visualstudio/azure/how-to-get-publish-profile-from-azure-app-service)
2. In your GitHub repository, go to **Settings → Secrets and variables → Actions → Secrets → New repository secret**. Name it `AZURE_WEBAPP_PUBLISH_PROFILE` and paste the entire contents of the downloaded `.PublishSettings` file. Keep the file and its contents out of Git. [Repository Actions settings](https://github.com/sejalagarwal186-netizen/react_demo_project/settings/secrets/actions) · [GitHub Docs — Actions secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)
3. On the **Variables** tab of the same page, select **New repository variable**. Set the name to `AZURE_WEBAPP_NAME` and the value to the exact Azure Web App name, for example `catalogue-app-new-demo`. Enter the app name alone. [GitHub Docs — Configuration variables](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables)

## 3. Add the workflow and run it yourself

1. Open the local [deployment workflow](.github/workflows/deploy-azure.yml) and copy its contents. On the GitHub repository's **Code** tab, select **Add file → Create new file**. Enter `.github/workflows/deploy-azure.yml` as the full filename, paste the script, and commit it to `main`. If GitHub requires a pull request, merge it into `main`. The project is already at the repository root. [GitHub repository](https://github.com/sejalagarwal186-netizen/react_demo_project)
2. Open **Actions → Catalogue Azure deployment** and check that the run triggered by your commit is green. With `AZURE_AUTO_DEPLOY` unset, this run builds and packages the app and skips the Azure upload.
3. In the same workflow, select **Run workflow**, choose `main`, check **Deploy to Azure after a successful build**, and select **Run workflow**. [GitHub Docs — Run a workflow manually](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)
4. When the deploy step turns green, open the Web App's **Overview** in Azure and visit its **Default domain**. Check that the catalogue shows products. Open `/itdesk`, create a test ticket, and refresh to confirm it was saved.

## 4. Turn on automatic deployment

After the manual deployment works, return to GitHub **Settings → Secrets and variables → Actions → Variables** and add `AZURE_AUTO_DEPLOY` with value `true`. Starting with the next push or merge to `main`, GitHub will deploy automatically after the build succeeds. To pause automatic deployments, set the variable to `false`. [GitHub Docs — Configuration variables](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables)

If a run fails, open it from the **Actions** tab and expand the failed step. For an authentication failure, check that SCM Basic Auth is enabled and that the GitHub secret contains the full publish profile for the app named in `AZURE_WEBAPP_NAME`. If the deployment succeeds but the site fails to start, check the startup command, Node version, and the Web App's **Log stream**. [Microsoft Learn — App Service logs](https://learn.microsoft.com/en-us/azure/app-service/troubleshoot-diagnostic-logs)
