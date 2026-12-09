[lendit_servers]
${public_ip} ansible_user=ubuntu ansible_ssh_private_key_file=${ssh_private_key_path}

[lendit_servers:vars]
ansible_python_interpreter=/usr/bin/python3
