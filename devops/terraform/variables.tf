variable "aws_region" {
  description = "AWS region where resources will be provisioned."
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Prefix used to tag and name AWS resources."
  type        = string
  default     = "lendit"
}

variable "vpc_cidr" {
  description = "CIDR block for the LendIt VPC."
  type        = string
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidr" {
  description = "CIDR block for the public subnet."
  type        = string
  default     = "10.0.1.0/24"
}

variable "instance_type" {
  description = "EC2 instance type for the LendIt application server (t3.micro is Free Tier eligible in ap-south-1)."
  type        = string
  default     = "t3.micro"
}

variable "key_name" {
  description = "Name of an existing AWS EC2 Key Pair for SSH access."
  type        = string
}

variable "ssh_private_key_path" {
  description = "Local path to the private key (.pem) matching key_name for Ansible SSH."
  type        = string
  default     = "~/.ssh/lendit-key.pem"
}

variable "allowed_ssh_cidr" {
  description = "CIDR block allowed to connect over SSH (port 22). Restrict to your IP in production."
  type        = string
  default     = "0.0.0.0/0"
}
