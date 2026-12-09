# LendIt DevOps Pipeline (Terraform + Ansible)

Automated AWS infrastructure provisioning (Terraform) and MERN stack server configuration (Ansible) for the LendIt application.

---

## Architecture

- **Terraform (`devops/terraform/`)**: Provisions an AWS VPC (`10.0.0.0/16`), Public Subnet (`10.0.1.0/24`), Internet Gateway, Route Table, Security Group (`22`, `80`, `443`), and an Ubuntu 22.04 LTS EC2 instance (`t3.micro` in `ap-south-1`), then generates `devops/ansible/inventory/hosts.ini`.
- **Ansible (`devops/ansible/`)**: Configures the EC2 instance across four modular roles:
  1. `common`: Installs `git`, `curl`, `build-essential`, `ca-certificates`, `gnupg`.
  2. `database`: Installs, starts, and enables MongoDB 7.0 (`mongod`).
  3. `backend`: Installs Node.js 20 LTS, clones the repository to `/opt/lendit`, installs `server/` production dependencies, writes `server/.env`, and runs Express on port `5000` via `systemd` (`lendit-api.service`).
  4. `nginx`: Builds the React frontend (`client/`), copies `client/dist/` to `/var/www/lendit`, serves the SPA on port `80`, and reverse-proxies `/api/` to `http://127.0.0.1:5000`.

---

## Prerequisites

1. **AWS CLI** configured with credentials (`aws configure` or `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`).
2. **EC2 Key Pair** created in `ap-south-1`, with the `.pem` file stored locally (e.g., `~/.ssh/lendit-key.pem` with `chmod 400`).
3. **Terraform** (`>= 1.5.0`) installed locally.
4. **Ansible** (`ansible-playbook`) installed on your control node (Linux, macOS, or WSL2 on Windows).

---

## Step 1: Provision Infrastructure with Terraform

```bash
cd devops/terraform

# 1. Create your local tfvars file (gitignored)
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your AWS key_name and ssh_private_key_path

# 2. Initialize providers
terraform init

# 3. Review the execution plan
terraform plan

# 4. Provision AWS resources and generate devops/ansible/inventory/hosts.ini
terraform apply
```

Verify outputs (including the EC2 public IP and application URL):

```bash
terraform output
```

---

## Step 2: Configure & Deploy with Ansible

> **Security Note:** Never commit `JWT_SECRET` to git. Pass it at runtime via `-e` or `LENDIT_JWT_SECRET`.

```bash
cd ../ansible

# 1. Verify inventory connectivity
ansible lendit_servers -m ping

# 2. Validate playbook syntax
ansible-playbook --syntax-check site.yml

# 3. Run the deployment playbook (supply a strong JWT_SECRET)
ansible-playbook site.yml -e "jwt_secret=replace_with_a_strong_random_secret"
```

---

## Step 3: Verify the Deployment

Open the URL printed by `terraform output app_url` (i.e., `http://<EC2_PUBLIC_IP>`), or check service health over SSH:

```bash
ssh -i /path/to/your-key.pem ubuntu@<EC2_PUBLIC_IP> "sudo systemctl status mongod lendit-api nginx --no-pager"
```

---

## Teardown

To destroy all AWS resources created by Terraform:

```bash
cd devops/terraform
terraform destroy
```
