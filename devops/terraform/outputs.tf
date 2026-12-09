output "vpc_id" {
  description = "ID of the LendIt VPC."
  value       = aws_vpc.main.id
}

output "public_subnet_id" {
  description = "ID of the public subnet."
  value       = aws_subnet.public.id
}

output "security_group_id" {
  description = "ID of the web/SSH security group."
  value       = aws_security_group.web.id
}

output "instance_id" {
  description = "ID of the provisioned EC2 instance."
  value       = aws_instance.app.id
}

output "instance_public_ip" {
  description = "Public IP address of the LendIt EC2 instance."
  value       = aws_instance.app.public_ip
}

output "app_url" {
  description = "HTTP URL for accessing the deployed LendIt application."
  value       = "http://${aws_instance.app.public_ip}"
}
